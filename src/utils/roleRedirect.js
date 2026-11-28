export const getRoleRedirectPath = (role) => {
  switch (role) {
    case "admin":
      return "/admin";
    case "operator":
      return "/operator";
    case "user":
    default:
      return "/";
  }
};
