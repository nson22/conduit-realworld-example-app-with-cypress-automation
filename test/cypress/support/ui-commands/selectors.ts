type ElementSelector = string | { selector: string; text: string };

export const selectors = {
  login: 'nav a[href$="/login"]',
  signup: 'nav a[href$="/register"]',

  emailInput: 'input[name="email"]',
  passwordInput: 'input[name="password"]',
  usernameInput: 'input[name="username"]',
  loginButton: { selector: "form button", text: "Login" },
  signupButton: { selector: "form button", text: "Sign up" },
  errorMessages: ".error-messages li",

  feedTab: { selector: ".feed-toggle .nav-link", text: "Your Feed" },
} satisfies Record<string, ElementSelector>;

export type ElementName = keyof typeof selectors;
