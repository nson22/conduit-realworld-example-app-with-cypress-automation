import { NavLink } from "react-router-dom";

function NavItem({ icon, text, url, state }) {
  const activeClass = ({ isActive }) => `nav-link ${isActive ? "active" : ""}`;

  return (
    <li className="nav-item">
      <NavLink
        className={activeClass}
        end
        state={state}
        to={url}
        data-cy={text.toLocaleLowerCase().replace(/\s+/g, "")}
      >
        {icon && <i className={icon}></i>} {text}
      </NavLink>
    </li>
  );
}

export default NavItem;
