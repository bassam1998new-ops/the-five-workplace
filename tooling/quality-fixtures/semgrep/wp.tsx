// ruleid: wp-no-service-role-in-client
export const key = process.env["SUPABASE_SERVICE_ROLE_KEY"];

// ok: wp-no-service-role-in-client
export const url = process.env["NEXT_PUBLIC_SUPABASE_URL"];

// ruleid: wp-no-service-role-in-client
declare function createAdminClient(): unknown;

export const Raw = ({ html }: { html: string }) => (
  // ruleid: wp-no-dangerously-set-inner-html
  <div dangerouslySetInnerHTML={{ __html: html }} />
);

export const Plain = ({ text }: { text: string }) => (
  // ok: wp-no-dangerously-set-inner-html
  <div>{text}</div>
);
