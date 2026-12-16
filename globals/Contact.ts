import type { GlobalConfig } from "payload";

export const Contact: GlobalConfig = {
  slug: "contact",
  label: "Page Contact",
  access: {
    read: () => true,
  },
  fields: [
    {
      name: "available",
      type: "checkbox",
      label: "Disponible pour de nouvelles opportunités",
      defaultValue: true,
    },
    {
      name: "availabilityLabel",
      type: "text",
      label: "Texte de disponibilité personnalisé (optionnel)",
      localized: true,
    },
    {
      name: "email",
      type: "email",
      label: "Adresse e-mail",
      defaultValue: "cheveche.d.athena05@gmail.com",
      required: true,
    },
    {
      name: "linkedinUrl",
      type: "text",
      label: "URL LinkedIn",
      defaultValue: "https://www.linkedin.com/in/athena-moreau",
    },
    {
      name: "cv",
      type: "upload",
      relationTo: "media",
      label: "CV (PDF)",
      localized: true,
      admin: {
        description:
          "Uploadez votre CV au format PDF (vous pouvez importer une version différente en FR et en EN).",
      },
    },
  ],
};
