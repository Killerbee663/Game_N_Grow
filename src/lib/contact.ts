/**
 * WhatsApp numbers in international format, digits only, such as `61400000000`.
 * The client supplies them. Until a number is set, the footer shows the button
 * as "coming soon" instead of a link.
 */
export const whatsappNumbers: Record<'australia' | 'jordan', string | undefined> = {
  australia: '61424345838',
  jordan: '962777735838',
};

/** The `wa.me` chat link for a number, or undefined while the number is missing. */
export function whatsappHref(number: string | undefined): string | undefined {
  return number ? `https://wa.me/${number}` : undefined;
}
