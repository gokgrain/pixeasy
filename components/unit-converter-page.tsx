import Link from "next/link";
import { unitCopy } from "@/content/unit-converter";
import { getMessages, localePath, localizedMetadata, siteUrl, type Locale } from "@/lib/i18n";
import { AdPlaceholder } from "./ad-placeholder";
import { FaqAccordion } from "./faq-accordion";
import { Footer, Header } from "./site-shell";
import { UnitConverter } from "./unit-converter";

const guidance = {
  en: {
    uses: "Check product dimensions in inches or centimeters, compare floor areas, convert luggage weight, scale liquid measurements, or check weather and file sizes.",
    steps: "Choose a category and two units.|Enter a value in either field and check all equivalent measurements.|Restore a past calculation by selecting it in Conversion History.",
    faq: [
      ["How do I convert millimeters to centimeters?", "Divide by 10. One inch is exactly 2.54 cm and one foot is 0.3048 m."],
      ["How do I convert square meters to pyeong?", "Multiply by 121/400. Pyeong is commonly used to describe floor area in Korean real estate."],
      ["Are US and UK gallons the same?", "A US liquid gallon is 3.785411784 L. A UK imperial gallon is 4.54609 L. Their fluid ounces differ as well. An ounce in the mass category measures mass."],
      ["How do I convert Celsius to Fahrenheit?", "Multiply Celsius by 9/5 and add 32. For example, 20 °C equals 68 °F."],
      ["What is the difference between KB and KiB?", "KB is 1,000 bytes in decimal SI units. KiB is 1,024 bytes in binary IEC units."],
      ["Can I convert pixels to millimeters?", "Use Image Size Calculator with the image’s PPI. Pixel counts alone do not determine a physical length."],
      ["Will my conversion history survive a refresh?", "Yes, when browser storage is available. Select a saved entry to restore it. Clearing browser data can remove your history."],
    ],
    basics: "1 lb = 0.45359237 kg. Duration uses fixed intervals such as 24-hour days and seven-day weeks. For local clock times, use the World Time Converter.",
  },
  ko: {
    uses: "제품 치수를 mm나 인치로 확인하거나, 부동산 면적, 여행 짐의 무게, 요리 재료의 부피, 기온과 파일 용량을 비교할 때 유용합니다.",
    steps: "변환 범주와 두 단위를 선택하세요.|어느 입력칸에든 값을 입력하고 전체 환산 결과를 확인하세요.|변환 기록에서 항목을 눌러 이전 계산을 복원하세요.",
    faq: [
      ["밀리미터를 센티미터로 어떻게 바꾸나요?", "밀리미터 값을 10으로 나누세요. 1인치는 정확히 2.54 cm, 1피트는 0.3048 m입니다."],
      ["제곱미터를 평으로 어떻게 바꾸나요?", "제곱미터 값에 121/400을 곱하세요. 평은 한국 부동산에서 바닥 면적을 나타낼 때 흔히 쓰입니다."],
      ["미국과 영국의 갤런은 같은가요?", "미국 액량 갤런은 3.785411784 L, 영국 갤런은 4.54609 L입니다. 액량 온스도 서로 다르며, 질량 범주의 온스는 무게를 나타냅니다."],
      ["섭씨를 화씨로 어떻게 바꾸나요?", "섭씨 값에 9/5를 곱하고 32를 더하세요. 20 °C는 68 °F입니다."],
      ["KB와 KiB는 어떻게 다른가요?", "십진법 SI 단위인 KB는 1,000바이트, 이진법 IEC 단위인 KiB는 1,024바이트입니다."],
      ["픽셀을 밀리미터로 바꿀 수 있나요?", "실제 길이에는 PPI 정보가 필요합니다. 이미지 크기 계산기에 픽셀 수와 PPI를 입력하세요."],
      ["새로고침해도 기록이 남나요?", "브라우저 저장소를 사용할 수 있으면 기록이 남습니다. 항목을 누르면 이전 계산을 복원할 수 있으며, 브라우저 데이터를 지우면 기록이 삭제될 수 있습니다."],
    ],
    basics: "1파운드는 0.45359237 kg입니다. 시간 길이는 24시간을 하루, 7일을 한 주로 계산합니다. 도시별 현지 시각은 세계 시간 변환기에서 비교하세요.",
  },
  ja: {
    uses: "製品の寸法、床面積、旅行の荷物の重さ、料理の分量、気温やファイル容量を異なる単位で比較できます。",
    steps: "換算の種類と二つの単位を選びます。|どちらかの欄に値を入力し、換算結果一覧を確認します。|以前の計算を戻すには、変換履歴の項目を選びます。",
    faq: [
      ["ミリメートルをセンチメートルに換算するには？", "ミリメートルの値を10で割ります。1インチは正確に2.54 cm、1フィートは0.3048 mです。"],
      ["平方メートルを韓国の坪に換算するには？", "平方メートルの値に121/400を掛けます。韓国の不動産では、床面積を示す際に坪（ピョン）がよく使われます。"],
      ["米ガロンと英ガロンは同じですか？", "米液量ガロンは3.785411784 L、英ガロンは4.54609 Lです。液量オンスも異なります。重さのオンスは質量の単位です。"],
      ["摂氏を華氏に換算するには？", "摂氏の値に9/5を掛け、32を足します。20 °Cは68 °Fです。"],
      ["KBとKiBの違いは何ですか？", "10進のSI単位では1 KBが1,000バイト、2進のIEC単位では1 KiBが1,024バイトです。"],
      ["ピクセルをミリメートルに換算できますか？", "実寸を求めるにはPPIが必要です。画像サイズ計算機にピクセル数とPPIを入力してください。"],
      ["ページを再読み込みしても履歴は残りますか？", "ブラウザの保存機能が使える場合は残ります。項目を選ぶと計算を復元でき、ブラウザのデータを消去すると履歴も消える場合があります。"],
    ],
    basics: "1ポンドは0.45359237 kgです。時間の長さは1日を24時間、1週間を7日として換算します。各都市の現地時刻は世界時間変換ツールで比較できます。",
  },
};

const path = "/unit-converter";
export function unitMetadata(locale: Locale) {
  const t = unitCopy[locale];
  return localizedMetadata(locale, path, t.seo + " | PixEasy", t.description);
}
export function UnitConverterPage({ locale }: { locale: Locale }) {
  const messages = getMessages(locale);
  const t = unitCopy[locale];
  const guide = guidance[locale];
  const faqs = guide.faq.map(([question, answer]) => ({ question, answer }));
  const url = siteUrl + localePath(locale, path);
  const zonesHref = localePath(locale, "/world-time-converter");
  const graph = { "@context": "https://schema.org", "@graph": [
    { "@type": "WebApplication", name: t.title, url, inLanguage: locale, description: t.description, applicationCategory: "UtilitiesApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: 0, priceCurrency: "USD" } },
    { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "PixEasy", item: siteUrl + localePath(locale) },
      { "@type": "ListItem", position: 2, name: t.title, item: url },
    ] },
    { "@type": "FAQPage", mainEntity: faqs.map(({ question, answer }) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })) },
  ] };
  return <><Header locale={locale} messages={messages} />
    <main className="wrap tool-main">
      <header className="tool-intro"><h1>{t.title}</h1><p>{t.description}</p></header>
      <UnitConverter locale={locale} zonesHref={zonesHref} />
      <AdPlaceholder label={messages.nav.advertisement} />
      <div className="tool-supporting-content">
        <section className="support-section"><h2>{t.useful}</h2><p>{guide.uses}</p></section>
        <section className="support-section"><h2>{t.how}</h2><ol className="how-to-steps">{guide.steps.split("|").map(step => <li key={step}><span>{step}</span></li>)}</ol></section>
        <section className="support-section"><h2>{t.understand}</h2><p>{guide.basics}</p></section>
        <section className="support-section"><h2>{t.faq}</h2><FaqAccordion items={faqs} /></section>
        <section className="support-section"><h2>{t.related}</h2><nav className="related-tool-grid" aria-label={t.related}>
          <Link href={localePath(locale, "/image-size-calculator")}>{t.pixels}</Link>
          <Link href={zonesHref}>{t.zones}</Link>
        </nav></section>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, "\\u003c") }} />
    </main><Footer locale={locale} messages={messages} /></>;
}
