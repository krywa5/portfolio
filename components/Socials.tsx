import { FunctionComponent } from "react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { FiPhone } from "react-icons/fi";
import { MdAlternateEmail } from "react-icons/md";

type Social = {
  icon: JSX.Element;
  path: string;
  label: string;
  external: boolean;
};

const socials: Social[] = [
  {
    icon: <FaGithub aria-hidden="true" />,
    path: "https://github.com/krywa5",
    label: "GitHub profile",
    external: true,
  },
  {
    icon: <FaLinkedin aria-hidden="true" />,
    path: "https://www.linkedin.com/in/krystianwasilewski/",
    label: "LinkedIn profile",
    external: true,
  },
  {
    icon: <MdAlternateEmail aria-hidden="true" />,
    path: "mailto:krystian.wasilewski@o2.pl",
    label: "Send email to krystian.wasilewski@o2.pl",
    external: false,
  },
  {
    icon: <FiPhone aria-hidden="true" />,
    path: "tel:+48889487298",
    label: "Call +48 889 487 298",
    external: false,
  },
];

interface SocialsProps {
  containerClassName?: string;
  iconsClassName?: string;
}

const Socials: FunctionComponent<SocialsProps> = ({
  containerClassName,
  iconsClassName,
}) => {
  return (
    <div className={containerClassName}>
      {socials.map((social) => (
        <a
          key={social.path}
          href={social.path}
          aria-label={social.label}
          className={iconsClassName}
          {...(social.external
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {})}
        >
          {social.icon}
        </a>
      ))}
    </div>
  );
};

export default Socials;
