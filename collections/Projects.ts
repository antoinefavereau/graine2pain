import type { CollectionConfig } from "payload";

export const Projects: CollectionConfig = {
  slug: "projects",
  admin: {
    useAsTitle: "title",
    components: {
      edit: {
        beforeDocumentControls: [
          "/components/admin/TranslateButton#TranslateButton",
        ],
      },
    },
  },
  fields: [
    {
      name: "order",
      type: "number",
      admin: {
        position: "sidebar",
      },
    },
    {
      name: "title",
      type: "text",
      required: true,
      localized: true,
    },
    {
      name: "titleHighlight",
      type: "text",
      label: "Partie colorée du titre (à la fin)",
      localized: true,
    },
    {
      name: "subTitle",
      type: "text",
      required: true,
      localized: true,
    },
    {
      name: "heroMedia",
      type: "blocks",
      label: "Visuel principal du projet",
      minRows: 1,
      maxRows: 1,
      required: true,
      admin: {
        description:
          "Choisissez un seul format d'affichage : image libre, mockup PC portable ou 3 mockups téléphone.",
      },
      blocks: [
        {
          slug: "singleImage",
          labels: {
            singular: "Image libre",
            plural: "Images libres",
          },
          fields: [
            {
              name: "image",
              type: "upload",
              relationTo: "media",
              label: "Image",
              required: true,
            },
          ],
        },
        {
          slug: "laptopMockup",
          labels: {
            singular: "Mockup PC portable",
            plural: "Mockups PC portable",
          },
          fields: [
            {
              name: "image",
              type: "upload",
              relationTo: "media",
              label: "Capture d'écran (format 16:10 recommandé)",
              required: true,
            },
          ],
        },
        {
          slug: "phoneMockups",
          labels: {
            singular: "Mockups téléphone (3 écrans)",
            plural: "Mockups téléphone",
          },
          fields: [
            {
              type: "row",
              fields: [
                {
                  name: "leftImage",
                  type: "upload",
                  relationTo: "media",
                  label: "Écran gauche",
                  required: true,
                },
                {
                  name: "centerImage",
                  type: "upload",
                  relationTo: "media",
                  label: "Écran central",
                  required: true,
                },
                {
                  name: "rightImage",
                  type: "upload",
                  relationTo: "media",
                  label: "Écran droit",
                  required: true,
                },
              ],
            },
          ],
        },
      ],
    },
    {
      name: "blocks",
      type: "blocks",
      localized: true,
      blocks: [
        // ─────────────────────────────────────────
        // TEXT BLOCK — Texte riche seul ou avec image optionnelle
        // Layout : label + paragraphe (bold, underline, italic...) + image optionnelle
        // ─────────────────────────────────────────
        {
          slug: "textBlock",
          labels: { singular: "Texte", plural: "Textes" },
          fields: [
            {
              name: "label",
              type: "text",
              label: "Label (ex: Le Défi)",
            },
            {
              name: "content",
              type: "richText",
              label: "Contenu",
              required: true,
            },
            {
              name: "image",
              type: "upload",
              relationTo: "media",
              label: "Image (optionnelle)",
            },
          ],
        },

        // ─────────────────────────────────────────
        // SPLIT STATS BLOCK — Texte gauche + cartes stats droite
        // Layout : label + titre 2 lignes + description + CTA | stat cards
        // ─────────────────────────────────────────
        {
          slug: "splitStatsBlock",
          labels: { singular: "Split Stats", plural: "Split Stats" },
          fields: [
            {
              name: "label",
              type: "text",
              label: "Label (ex: Discovery)",
            },
            {
              name: "title",
              type: "text",
              label: "Titre principal",
              required: true,
            },
            {
              name: "titleHighlight",
              type: "text",
              label: "Partie colorée du titre (à la fin)",
            },
            {
              name: "description",
              type: "richText",
              label: "Description",
            },
            {
              name: "ctaLabel",
              type: "text",
              label: "Texte du lien CTA",
            },
            {
              name: "ctaUrl",
              type: "text",
              label: "URL du lien CTA",
            },
            {
              name: "ctaIcon",
              type: "upload",
              relationTo: "media",
              label: "Icône du lien CTA",
            },
            {
              name: "stats",
              type: "array",
              label: "Cartes de statistiques",
              fields: [
                {
                  name: "label",
                  type: "text",
                  label: "Label (ex: Sondage utilisation Mobile)",
                  required: true,
                },
                {
                  name: "value",
                  type: "text",
                  label: "Valeur (ex: 100%)",
                  required: true,
                },
              ],
            },
          ],
        },

        // ─────────────────────────────────────────
        // SPLIT MEDIA BLOCK — Médias gauche + texte droite
        // Layout : images/mockups | label + titre + description + CTA
        // ─────────────────────────────────────────
        {
          slug: "splitMediaBlock",
          labels: { singular: "Split Médias", plural: "Split Médias" },
          fields: [
            {
              name: "label",
              type: "text",
              label: "Label (ex: Delivery)",
            },
            {
              name: "title",
              type: "text",
              label: "Titre principal",
              required: true,
            },
            {
              name: "titleHighlight",
              type: "text",
              label: "Partie colorée du titre (à la fin)",
            },
            {
              name: "description",
              type: "richText",
              label: "Description (avec bullets si besoin)",
            },
            {
              name: "ctaLabel",
              type: "text",
              label: "Texte du lien CTA",
            },
            {
              name: "ctaUrl",
              type: "text",
              label: "URL du lien CTA",
            },
            {
              name: "ctaIcon",
              type: "upload",
              relationTo: "media",
              label: "Icône du lien CTA",
            },
            {
              name: "mediaLayout",
              type: "radio",
              label: "Type d'affichage des médias",
              defaultValue: "grid",
              required: true,
              options: [
                {
                  label: "Grille d'images (2 à 4 images)",
                  value: "grid",
                },
                {
                  label: "Mockups téléphone (2 images)",
                  value: "mockup",
                },
              ],
              admin: {
                layout: "horizontal",
                description:
                  "Grille : 2 images empilées l'une au-dessus de l'autre, ou 3 à 4 images en grille. Mockups : exactement 2 images dans des cadres téléphone.",
              },
            },
            {
              name: "medias",
              type: "array",
              label: "Images / Mockups",
              minRows: 2,
              maxRows: 4,
              required: true,
              admin: {
                description:
                  "Mode Mockups : exactement 2 images. Mode Grille : entre 2 et 4 images.",
              },
              validate: (value, { siblingData }) => {
                const layout = (
                  siblingData as { mediaLayout?: string } | undefined
                )?.mediaLayout;
                const count = Array.isArray(value) ? value.length : 0;

                if (layout === "mockup") {
                  if (count === 2) return true;
                  return "Le mode Mockups nécessite exactement 2 images.";
                }

                if (count >= 2 && count <= 4) return true;
                return "Le mode Grille nécessite entre 2 et 4 images.";
              },
              fields: [
                {
                  name: "image",
                  type: "upload",
                  relationTo: "media",
                  required: true,
                },
                {
                  name: "caption",
                  type: "text",
                  label: "Légende (mode Mockups)",
                },
              ],
            },
          ],
        },

        // ─────────────────────────────────────────
        // SPLIT TEXT BLOCK — Carte 2 colonnes : titre + sous-titre + CTA gauche | texte riche droite
        // ─────────────────────────────────────────
        {
          slug: "splitTextBlock",
          labels: {
            singular: "Split Texte",
            plural: "Split Textes",
          },
          fields: [
            {
              name: "label",
              type: "text",
              label: "Label (optionnel)",
            },
            {
              name: "title",
              type: "text",
              label: "Titre principal",
              required: true,
            },
            {
              name: "subTitle",
              type: "text",
              label: "Sous-titre",
            },
            {
              name: "ctaLabel",
              type: "text",
              label: "Texte du lien CTA",
            },
            {
              name: "ctaUrl",
              type: "text",
              label: "URL du lien CTA",
            },
            {
              name: "ctaIcon",
              type: "upload",
              relationTo: "media",
              label: "Icône du lien CTA",
            },
            {
              name: "ctaNote",
              type: "text",
              label: "Note à côté du CTA (optionnelle)",
            },
            {
              name: "content",
              type: "richText",
              label: "Contenu",
              required: true,
            },
          ],
        },
      ],
    },
  ],
};
