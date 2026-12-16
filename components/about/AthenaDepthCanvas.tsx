"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { twMerge } from "tailwind-merge";

export interface AthenaDepthState {
  scanY?: number;
  scanIntensity?: number;
  parallaxWeight?: number;
  scrollTilt?: number;
  accentMix?: number;
}

export interface AthenaDepthCanvasHandle {
  updateState: (state: AthenaDepthState) => void;
}

export interface AthenaDepthCanvasProps {
  imageSrc?: string;
  depthSrc?: string;
  onReadyChange?: (ready: boolean) => void;
  className?: string;
}

const VERTEX_SHADER_SOURCE = `
attribute vec2 aPos;
varying vec2 vUv;

void main() {
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER_SOURCE = `
precision mediump float;

varying vec2 vUv;

uniform sampler2D uImage;
uniform sampler2D uDepth;
uniform vec2 uPointer;
uniform float uParallaxWeight;
uniform float uScrollTilt;
uniform float uScanY;
uniform float uScanIntensity;
uniform float uAccentMix;

void main() {
  vec2 imgUv = (vUv - 0.5) * 1.08 + 0.5;

  vec2 shift = (uPointer + vec2(uScrollTilt * 0.35, 0.0)) * vec2(0.032, 0.011) * uParallaxWeight;

  float d = texture2D(uDepth, clamp(imgUv, 0.0, 1.0)).r;
  vec2 displacedUv = imgUv;
  for (int i = 0; i < 4; i++) {
    displacedUv = imgUv - shift * (d - 0.45);
    d = texture2D(uDepth, clamp(displacedUv, 0.0, 1.0)).r;
  }

  if (
    displacedUv.x < 0.0 ||
    displacedUv.x > 1.0 ||
    displacedUv.y < 0.0 ||
    displacedUv.y > 1.0
  ) {
    gl_FragColor = vec4(0.0);
    return;
  }

  vec4 tex = texture2D(uImage, displacedUv);
  if (tex.a < 0.004) {
    gl_FragColor = vec4(0.0);
    return;
  }

  vec3 rgb = tex.rgb / tex.a;

  // Compute smooth surface normal from depth map
  vec2 texel = vec2(2.0 / 288.0, 2.0 / 847.0);
  float dL = texture2D(uDepth, clamp(displacedUv - vec2(texel.x, 0.0), 0.0, 1.0)).r;
  float dR = texture2D(uDepth, clamp(displacedUv + vec2(texel.x, 0.0), 0.0, 1.0)).r;
  float dU = texture2D(uDepth, clamp(displacedUv - vec2(0.0, texel.y), 0.0, 1.0)).r;
  float dD = texture2D(uDepth, clamp(displacedUv + vec2(0.0, texel.y), 0.0, 1.0)).r;

  vec3 n = normalize(vec3((dL - dR) * 2.4, (dD - dU) * 2.4, 0.38));
  vec3 lightDir = normalize(vec3(uPointer.x * 0.9, -uPointer.y * 0.7 + 0.25, 1.0));
  vec3 halfVec = normalize(lightDir + vec3(0.0, 0.0, 1.0));

  float diff = clamp(dot(n, lightDir), 0.0, 1.0);
  float spec = pow(max(dot(n, halfVec), 0.0), 14.0);
  float rim = pow(1.0 - clamp(n.z, 0.0, 1.0), 2.0);

  vec3 heroTint = vec3(0.88, 0.82, 1.0);
  vec3 scanTint = vec3(0.239, 0.863, 0.592);
  vec3 lightColor = mix(heroTint, scanTint, clamp(uAccentMix, 0.0, 1.0));

  rgb *= 0.95 + 0.09 * diff;
  rgb += lightColor * (spec * 0.11 + rim * 0.055 * (0.35 + 0.65 * abs(uPointer.x)));

  // Topographic 3D laser scan contour
  if (uScanIntensity > 0.001) {
    float distBelow = displacedUv.y - uScanY;
    if (distBelow >= -0.015) {
      float topoDist = distBelow - (d - 0.45) * 0.028;
      float contour = 1.0 - smoothstep(0.0, 0.012, abs(topoDist));

      float trailMask = smoothstep(-0.004, 0.004, distBelow) * (1.0 - smoothstep(0.0, 0.075, distBelow));
      float isoRings = 0.5 + 0.5 * cos(d * 56.0 - distBelow * 90.0);
      float scanLines = 0.5 + 0.5 * sin(displacedUv.y * 420.0);
      float trail = trailMask * (0.22 + 0.35 * pow(isoRings, 3.0) + 0.15 * scanLines);

      rgb += scanTint * (contour * 0.75 + trail) * uScanIntensity;
    }
  }

  gl_FragColor = vec4(clamp(rgb, 0.0, 1.0) * tex.a, tex.a);
}
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

const TARGET_ASPECT = 2540 / 864;

const AthenaDepthCanvas = forwardRef<
  AthenaDepthCanvasHandle,
  AthenaDepthCanvasProps
>(function AthenaDepthCanvas(
  {
    imageSrc = "/images/athena-3d.png",
    depthSrc = "/images/athena-3d-depth.webp",
    onReadyChange,
    className,
  },
  ref,
) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onReadyChangeRef = useRef(onReadyChange);
  onReadyChangeRef.current = onReadyChange;

  const stateRef = useRef({
    scanY: 0,
    scanIntensity: 0,
    parallaxWeight: 1,
    scrollTilt: 0,
    accentMix: 0,
    targetX: 0,
    targetY: 0,
    currentX: 0,
    currentY: 0,
  });

  const requestDrawRef = useRef<(() => void) | null>(null);

  useImperativeHandle(
    ref,
    () => ({
      updateState(next: AthenaDepthState) {
        const s = stateRef.current;
        let changed = false;

        if (next.scanY !== undefined && next.scanY !== s.scanY) {
          s.scanY = next.scanY;
          changed = true;
        }
        if (
          next.scanIntensity !== undefined &&
          next.scanIntensity !== s.scanIntensity
        ) {
          s.scanIntensity = next.scanIntensity;
          changed = true;
        }
        if (
          next.parallaxWeight !== undefined &&
          next.parallaxWeight !== s.parallaxWeight
        ) {
          s.parallaxWeight = next.parallaxWeight;
          changed = true;
        }
        if (next.scrollTilt !== undefined && next.scrollTilt !== s.scrollTilt) {
          s.scrollTilt = next.scrollTilt;
          changed = true;
        }
        if (next.accentMix !== undefined && next.accentMix !== s.accentMix) {
          s.accentMix = next.accentMix;
          changed = true;
        }

        if (changed) {
          requestDrawRef.current?.();
        }
      },
    }),
    [],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onReadyChangeRef.current?.(false);
      return;
    }

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      powerPreference: "default",
    });

    if (!gl) {
      onReadyChangeRef.current?.(false);
      return;
    }

    const vertShader = compileShader(
      gl,
      gl.VERTEX_SHADER,
      VERTEX_SHADER_SOURCE,
    );
    const fragShader = compileShader(
      gl,
      gl.FRAGMENT_SHADER,
      FRAGMENT_SHADER_SOURCE,
    );
    if (!vertShader || !fragShader) {
      if (vertShader) gl.deleteShader(vertShader);
      if (fragShader) gl.deleteShader(fragShader);
      onReadyChangeRef.current?.(false);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vertShader);
      gl.deleteShader(fragShader);
      onReadyChangeRef.current?.(false);
      return;
    }

    gl.attachShader(program, vertShader);
    gl.attachShader(program, fragShader);
    gl.linkProgram(program);
    gl.deleteShader(vertShader);
    gl.deleteShader(fragShader);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      onReadyChangeRef.current?.(false);
      return;
    }

    gl.useProgram(program);

    const quadBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const aPosLoc = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPosLoc);
    gl.vertexAttribPointer(aPosLoc, 2, gl.FLOAT, false, 0, 0);

    const uImageLoc = gl.getUniformLocation(program, "uImage");
    const uDepthLoc = gl.getUniformLocation(program, "uDepth");
    const uPointerLoc = gl.getUniformLocation(program, "uPointer");
    const uParallaxWeightLoc = gl.getUniformLocation(
      program,
      "uParallaxWeight",
    );
    const uScrollTiltLoc = gl.getUniformLocation(program, "uScrollTilt");
    const uScanYLoc = gl.getUniformLocation(program, "uScanY");
    const uScanIntensityLoc = gl.getUniformLocation(program, "uScanIntensity");
    const uAccentMixLoc = gl.getUniformLocation(program, "uAccentMix");

    gl.uniform1i(uImageLoc, 0);
    gl.uniform1i(uDepthLoc, 1);

    let imageTex: WebGLTexture | null = null;
    let depthTex: WebGLTexture | null = null;
    let texturesReady = false;
    let isDisposed = false;
    let rafId: number | null = null;
    let needsDraw = false;
    let microtaskQueued = false;
    let hasRenderedFirstFrame = false;

    const createTexture = (
      unit: number,
      img: HTMLImageElement,
      premultiply: boolean,
    ): WebGLTexture | null => {
      const tex = gl.createTexture();
      if (!tex) return null;
      gl.activeTexture(unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premultiply);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      return tex;
    };

    const drawFrame = () => {
      if (isDisposed || !texturesReady || gl.isContextLost()) return;
      const s = stateRef.current;

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.uniform2f(uPointerLoc, s.currentX, s.currentY);
      gl.uniform1f(uParallaxWeightLoc, s.parallaxWeight);
      gl.uniform1f(uScrollTiltLoc, s.scrollTilt);
      gl.uniform1f(uScanYLoc, s.scanY);
      gl.uniform1f(uScanIntensityLoc, s.scanIntensity);
      gl.uniform1f(uAccentMixLoc, s.accentMix);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      if (!hasRenderedFirstFrame) {
        hasRenderedFirstFrame = true;
        onReadyChangeRef.current?.(true);
      }
    };

    const tick = () => {
      rafId = null;
      if (isDisposed || !texturesReady) return;

      const s = stateRef.current;
      const dx = s.targetX - s.currentX;
      const dy = s.targetY - s.currentY;
      const isEasing = Math.abs(dx) > 0.0005 || Math.abs(dy) > 0.0005;

      if (isEasing) {
        s.currentX += dx * 0.14;
        s.currentY += dy * 0.14;
        needsDraw = true;
      } else if (s.currentX !== s.targetX || s.currentY !== s.targetY) {
        s.currentX = s.targetX;
        s.currentY = s.targetY;
        needsDraw = true;
      }

      if (needsDraw) {
        needsDraw = false;
        drawFrame();
      }

      if (
        Math.abs(s.targetX - s.currentX) > 0.0005 ||
        Math.abs(s.targetY - s.currentY) > 0.0005
      ) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const schedulePointerTick = () => {
      needsDraw = true;
      if (!texturesReady || isDisposed) return;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const scheduleImmediateDraw = () => {
      needsDraw = true;
      if (!texturesReady || isDisposed || microtaskQueued) return;
      microtaskQueued = true;
      queueMicrotask(() => {
        microtaskQueued = false;
        if (isDisposed || !texturesReady || !needsDraw) return;
        needsDraw = false;
        drawFrame();
      });
    };

    requestDrawRef.current = scheduleImmediateDraw;

    const updateCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vh = window.innerHeight || 900;
      const isDesktop = window.innerWidth >= 768;
      const maxVisualHeight = vh * (isDesktop ? 0.6 * 3.2 : 0.6 * 2);
      const maxVisualWidth = maxVisualHeight / TARGET_ASPECT;
      const targetW = Math.min(
        864,
        Math.max(384, Math.round(maxVisualWidth * dpr)),
      );
      const targetH = Math.round(targetW * TARGET_ASPECT);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
        if (texturesReady) {
          drawFrame();
        }
      }
    };

    updateCanvasSize();

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      stateRef.current.targetX = Math.max(
        -1,
        Math.min(1, (e.clientX / vw) * 2 - 1),
      );
      stateRef.current.targetY = Math.max(
        -1,
        Math.min(1, (e.clientY / vh) * 2 - 1),
      );
      schedulePointerTick();
    };

    const resetPointer = () => {
      stateRef.current.targetX = 0;
      stateRef.current.targetY = 0;
      schedulePointerTick();
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      texturesReady = false;
      hasRenderedFirstFrame = false;
      onReadyChangeRef.current?.(false);
    };

    window.addEventListener("resize", updateCanvasSize, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    document.addEventListener("pointerleave", resetPointer);
    window.addEventListener("blur", resetPointer);
    canvas.addEventListener("webglcontextlost", handleContextLost);

    Promise.all([loadImage(imageSrc), loadImage(depthSrc)])
      .then(([colorImg, depthImg]) => {
        if (isDisposed || gl.isContextLost()) return;
        imageTex = createTexture(gl.TEXTURE0, colorImg, true);
        depthTex = createTexture(gl.TEXTURE1, depthImg, false);
        if (!imageTex || !depthTex) {
          onReadyChangeRef.current?.(false);
          return;
        }
        texturesReady = true;
        needsDraw = false;
        drawFrame();
      })
      .catch(() => {
        if (!isDisposed) {
          onReadyChangeRef.current?.(false);
        }
      });

    return () => {
      isDisposed = true;
      requestDrawRef.current = null;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", updateCanvasSize);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerleave", resetPointer);
      window.removeEventListener("blur", resetPointer);
      canvas.removeEventListener("webglcontextlost", handleContextLost);

      if (!gl.isContextLost()) {
        if (imageTex) gl.deleteTexture(imageTex);
        if (depthTex) gl.deleteTexture(depthTex);
        if (quadBuffer) gl.deleteBuffer(quadBuffer);
        gl.deleteProgram(program);
      }
      onReadyChangeRef.current?.(false);
    };
  }, [imageSrc, depthSrc]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={twMerge(
        "absolute inset-[-4%] w-[108%] h-[108%] pointer-events-none",
        className,
      )}
    />
  );
});

export default AthenaDepthCanvas;
