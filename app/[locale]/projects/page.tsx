import { redirect } from "@/i18n/navigation";

export default async function ProjectsRedirectPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  redirect({ href: "/showroom", locale });
}
