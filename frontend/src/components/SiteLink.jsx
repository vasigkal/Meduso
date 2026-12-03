import { Link } from "react-router-dom";
import { useLanguage } from "../language";
import { localeFromPath, localizedPath } from "../siteRoutes";

export default function SiteLink({ to, ...props }) {
  const { language } = useLanguage();
  const target = typeof to === "string" && /^\/(?!\/)/.test(to)
    && !/^\/admin(?:[/?#]|$)/.test(to) && !localeFromPath(to)
    ? localizedPath(to, language)
    : to;
  return <Link {...props} to={target} />;
}
