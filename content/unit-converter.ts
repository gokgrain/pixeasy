import { categories, unitIds } from "@/lib/unit-converter";

const names = {
  en: [
    "Millimeter|Centimeter|Meter|Kilometer|Inch|Foot|Yard|Mile",
    "Square millimeter|Square centimeter|Square meter|Square kilometer|Hectare|Square inch|Square foot|Square yard|Acre|Pyeong",
    "Milligram|Gram|Kilogram|Metric tonne|Ounce (mass)|Pound",
    "Milliliter|Liter|Cubic centimeter|Cubic meter|US liquid gallon|UK imperial gallon|US fluid ounce|UK imperial fluid ounce|US customary cup|Metric cup (250 mL)",
    "Celsius|Fahrenheit|Kelvin", "Meter per second|Kilometer per hour|Mile per hour|Knot",
    "Millisecond|Second|Minute|Hour|Day|Week", "Byte|Kilobyte|Megabyte|Gigabyte|Terabyte|Kibibyte|Mebibyte|Gibibyte|Tebibyte",
  ],
  ko: [
    "밀리미터|센티미터|미터|킬로미터|인치|피트|야드|마일",
    "제곱밀리미터|제곱센티미터|제곱미터|제곱킬로미터|헥타르|제곱인치|제곱피트|제곱야드|에이커|평",
    "밀리그램|그램|킬로그램|미터톤|온스(질량)|파운드",
    "밀리리터|리터|세제곱센티미터|세제곱미터|미국 액량 갤런|영국 갤런|미국 액량 온스|영국 액량 온스|미국 관용 컵|미터법 컵(250 mL)",
    "섭씨|화씨|켈빈", "초속 미터|시속 킬로미터|시속 마일|노트",
    "밀리초|초|분|시간|일|주", "바이트|킬로바이트|메가바이트|기가바이트|테라바이트|키비바이트|메비바이트|기비바이트|테비바이트",
  ],
  ja: [
    "ミリメートル|センチメートル|メートル|キロメートル|インチ|フィート|ヤード|マイル",
    "平方ミリメートル|平方センチメートル|平方メートル|平方キロメートル|ヘクタール|平方インチ|平方フィート|平方ヤード|エーカー|坪（韓国のピョン）",
    "ミリグラム|グラム|キログラム|メートルトン|オンス（質量）|ポンド",
    "ミリリットル|リットル|立方センチメートル|立方メートル|米液量ガロン|英ガロン|米液量オンス|英液量オンス|米慣用カップ|メートル法カップ（250 mL）",
    "摂氏|華氏|ケルビン", "メートル毎秒|キロメートル毎時|マイル毎時|ノット",
    "ミリ秒|秒|分|時間|日|週", "バイト|キロバイト|メガバイト|ギガバイト|テラバイト|キビバイト|メビバイト|ギビバイト|テビバイト",
  ],
};
export type UnitLocale = keyof typeof names;
export const unitNames = Object.fromEntries(categories.flatMap((category, index) =>
  unitIds(category).map((id, position) => [id, Object.fromEntries(
    (Object.keys(names) as UnitLocale[]).map(locale => [locale, names[locale][index].split("|")[position]])
  )])
)) as Record<string, Record<UnitLocale, string>>;

const keys = ["title","seo","description","from","to","value","swap","copy","reset","save","all","history","auto","empty","privacy","clear","confirm","copyAll","more","less","remove","restore","invalid","absolute","copied","copyFailed","search","noMatches","useful","how","understand","faq","related","pixels","zones"] as const;
function labels(values: string) {
  return Object.fromEntries(keys.map((key, i) => [key, values.split("|")[i]])) as Record<typeof keys[number], string>;
}
export const unitCopy = {
  en: labels("Unit Converter|Unit Converter – Length, Area, Weight & More|Convert length, area, weight, volume, temperature, and more. Compare equivalent units instantly and save conversion history in your browser.|From|To|Value|Swap units|Copy|Reset|Save to history|All conversions|Conversion history|Auto-save|Your recent conversions will appear here.|Your conversion history is stored only in this browser. Clearing browser data can remove it.|Clear history|Clear all conversion history?|Copy all history|Show more|Show less|Delete|Restore|Enter a valid value in the supported range.|Temperature cannot be below absolute zero.|Copied|Unable to copy|Search units|No matching units|When this tool is useful|How to use|Understanding unit conversions|Frequently asked questions|Related tools|Convert pixels to physical units with Image Size Calculator|Compare time zones with World Time Converter"),
  ko: labels("단위 변환기|단위 변환기 - 길이·면적·무게 단위 환산|길이, 면적, 무게, 부피, 온도 등 다양한 단위를 바로 환산하세요. 여러 단위의 결과를 비교하고 변환 기록을 브라우저에 저장할 수 있습니다.|변환 전|변환 후|값|단위 바꾸기|복사|초기화|기록 저장|모든 변환 결과|변환 기록|자동 저장|최근 변환 기록이 여기에 표시됩니다.|변환 기록은 현재 브라우저에만 저장됩니다. 브라우저 데이터를 지우면 기록이 삭제될 수 있습니다.|기록 지우기|변환 기록을 모두 지울까요?|기록 모두 복사|더 보기|접기|삭제|복원|지원 범위 안의 올바른 값을 입력하세요.|절대 영도보다 낮은 온도는 입력할 수 없습니다.|복사했습니다|복사할 수 없습니다|단위 검색|일치하는 단위 없음|이럴 때 유용합니다|사용 방법|단위 환산 알아보기|자주 묻는 질문|관련 도구|이미지 크기 계산기로 픽셀을 실제 길이로 변환|세계 시간 변환기로 도시별 시차 비교"),
  ja: labels("単位変換ツール|単位変換ツール - 長さ・面積・重さの換算|長さ、面積、重さ、体積、温度などの単位をすぐに換算できます。複数の単位を比較し、変換履歴をブラウザに保存できます。|変換元|変換先|値|単位を入れ替え|コピー|リセット|履歴に保存|換算結果一覧|変換履歴|自動保存|最近の変換履歴がここに表示されます。|変換履歴はこのブラウザ内にのみ保存されます。ブラウザのデータを消去すると履歴が消えることがあります。|履歴を消去|すべての変換履歴を消去しますか？|履歴をすべてコピー|もっと見る|閉じる|削除|復元|対応範囲内の有効な値を入力してください。|絶対零度を下回る温度は入力できません。|コピーしました|コピーできませんでした|単位を検索|該当する単位がありません|こんなときに便利です|使い方|単位換算の基礎|よくある質問|関連ツール|画像サイズ計算機でピクセルを長さに換算|世界時間変換ツールで都市間の時差を比較"),
};
export const categoryNames = {
  en: ["Length", "Area", "Weight / Mass", "Volume", "Temperature", "Speed", "Time duration", "Data storage"],
  ko: ["길이", "면적", "무게·질량", "부피", "온도", "속도", "시간 길이", "데이터 용량"],
  ja: ["長さ", "面積", "重さ・質量", "体積", "温度", "速さ", "時間の長さ", "データ容量"],
};
