// Cormorant'ın şapkalı harfleri (â î û) çok uzun ve kopuk çizilir ("Mekân" "Meka^n" gibi okunur).
// Başlık yazı tipinde bu harfler EB Garamond'dan alınır; metnin geri kalanı aynen kalır.
import { Fragment } from 'react';

const CIRC = /([âÂîÎûÛ])/;

export function DisplayText({ text }: { text: string }) {
  if (!CIRC.test(text)) return <>{text}</>;
  return (
    <>
      {text.split(CIRC).map((part, i) =>
        i % 2 ? (
          <span key={i} className="circ-glyph">
            {part}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}
