import DocumentLanguage from "@/components/layout/DocumentLanguage";

const earlyEnglishLanguageScript = `document.documentElement.lang = "en";`;

export default function EnglishLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div lang="en">
      <script
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: earlyEnglishLanguageScript }}
      />
      <DocumentLanguage language="en" />
      {children}
    </div>
  );
}
