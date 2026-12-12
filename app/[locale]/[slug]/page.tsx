import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LegalPage } from "@/components/legal-page";
import { ToolPage } from "@/components/tool-page";
import { ImageSizeCalculatorPage } from "@/components/image-size-calculator-page";
import { PixelateImagePage } from "@/components/pixelate-image-page";
import { WorldTimeConverterPage } from "@/components/world-time-converter-page";
import { UnitConverterPage, unitMetadata } from "@/components/unit-converter-page";
import { calculatorMetadata, getMessages, getToolConfig, isLocalizedLocale, localizedLocales, localizedMetadata, pixelateMetadata, toolKindFromSlug, toolKinds, toolMetadata, worldTimeMetadata } from "@/lib/i18n";

const legalSlugs = ["about","privacy","terms"] as const;
type LegalSlug=(typeof legalSlugs)[number];
function isLegalSlug(value:string):value is LegalSlug{return legalSlugs.includes(value as LegalSlug);}

export function generateStaticParams(){
  return localizedLocales.flatMap((locale)=>[
    ...toolKinds.map((kind)=>({locale,slug:getMessages(locale).tools[kind].slug})),
    {locale,slug:"image-size-calculator"},
    {locale,slug:"pixelate-image"},
    {locale,slug:"world-time-converter"},
    {locale,slug:"unit-converter"},
    ...legalSlugs.map((slug)=>({locale,slug})),
  ]);
}

export async function generateMetadata({params}:{params:Promise<{locale:string;slug:string}>}):Promise<Metadata>{
  const {locale,slug}=await params;
  if(!isLocalizedLocale(locale)) return {};
  const kind=toolKindFromSlug(slug);
  if(kind) return toolMetadata(locale,kind);
  if(slug==="image-size-calculator") return calculatorMetadata(locale);
  if(slug==="pixelate-image") return pixelateMetadata(locale);
  if(slug==="world-time-converter") return worldTimeMetadata(locale);
  if(slug==="unit-converter") return unitMetadata(locale);
  if(isLegalSlug(slug)){
    const page=getMessages(locale).legal[slug];
    return localizedMetadata(locale,`/${slug}`,page.seoTitle,page.seoDescription);
  }
  return {};
}

export default async function Page({params}:{params:Promise<{locale:string;slug:string}>}){
  const {locale,slug}=await params;
  if(!isLocalizedLocale(locale)) notFound();
  const kind=toolKindFromSlug(slug);
  if(kind) return <ToolPage config={getToolConfig(locale,kind)}/>;
  if(slug==="image-size-calculator") return <ImageSizeCalculatorPage locale={locale}/>;
  if(slug==="pixelate-image") return <PixelateImagePage locale={locale}/>;
  if(slug==="world-time-converter") return <WorldTimeConverterPage locale={locale}/>;
  if(slug==="unit-converter") return <UnitConverterPage locale={locale}/>;
  if(isLegalSlug(slug)){
    const messages=getMessages(locale);
    const page=messages.legal[slug];
    return <LegalPage locale={locale} messages={messages} title={page.title}>{page.sections.map((item)=><section key={item.heading||item.body}>{item.heading&&<h2>{item.heading}</h2>}<p>{item.body}</p></section>)}</LegalPage>;
  }
  notFound();
}
