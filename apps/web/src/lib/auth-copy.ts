import type { AuthFieldError } from "@/lib/auth-password";
import type { Locale } from "@/lib/locale";

export const authCopy: Record<
  Locale,
  {
    signIn: string;
    signUp: string;
    accountTabs: string;
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
    newPassword: string;
    showPassword: string;
    hidePassword: string;
    emailPlaceholder: string;
    passwordHint: string;
    submitSignIn: string;
    submitSignUp: string;
    forgotPassword: string;
    forgotIntro: string;
    sendReset: string;
    resetSent: string;
    emailTaken: string;
    sendRecovery: string;
    backToSignIn: string;
    resetTitle: string;
    resetIntro: string;
    linkExpired: string;
    confirmTitle: string;
    confirmIntro: string;
    confirmNeedCode: string;
    code: string;
    submitCode: string;
    resendCode: string;
    codeSent: string;
    differentEmail: string;
    errors: Record<AuthFieldError, string>;
  }
> = {
  en: {
    signIn: "Sign in",
    signUp: "Sign up",
    accountTabs: "Account",
    name: "Name",
    email: "Email",
    password: "Password",
    confirmPassword: "Confirm password",
    newPassword: "New password",
    showPassword: "Show",
    hidePassword: "Hide",
    emailPlaceholder: "you@example.com",
    passwordHint: "Use at least 8 characters, with a letter and a number.",
    submitSignIn: "Sign in",
    submitSignUp: "Create account",
    forgotPassword: "Forgot password?",
    forgotIntro: "Enter your email and we will send a reset link.",
    sendReset: "Send reset link",
    resetSent: "If that email has an account, we sent a reset link.",
    emailTaken: "An account already uses this email.",
    sendRecovery: "Send a reset link",
    backToSignIn: "Back to sign in",
    resetTitle: "Reset password",
    resetIntro: "Choose a new password.",
    linkExpired:
      "That link has expired or is not valid. Enter your email and we will send a new one.",
    confirmTitle: "Check your email",
    confirmIntro: "We sent a 6-digit code to {email}. Enter it to confirm your email and sign in.",
    confirmNeedCode: "Your account is ready. Send a code to {email}, then enter it here.",
    code: "Code",
    submitCode: "Confirm email",
    resendCode: "Send a new code",
    codeSent: "We sent a new code.",
    differentEmail: "Use a different email",
    errors: {
      missing_name: "Enter your name.",
      name_too_long: "Use a shorter name.",
      invalid_name: "Name can't include those characters.",
      missing_email: "Enter an email address.",
      invalid_email: "Enter a valid email address.",
      missing_password: "Enter a password.",
      password_short: "Use at least 8 characters.",
      password_long: "Use at most 72 characters.",
      password_weak: "Use a letter and a number.",
      password_is_email: "Use a password that is not your email.",
      password_mismatch: "Those passwords do not match.",
      email_taken: "An account already uses this email.",
      email_not_confirmed: "Confirm your email before you sign in.",
      invalid_code: "That code is wrong or has expired.",
      wrong_sign_in: "That email or password is wrong.",
      rate_limited: "Wait a minute, then try again.",
      recovery_failed: "Could not send the email. Try again.",
      reset_failed: "Could not update the password. Try again.",
      unavailable: "Something went wrong. Try again.",
    },
  },
  "pt-BR": {
    signIn: "Entrar",
    signUp: "Criar conta",
    accountTabs: "Conta",
    name: "Nome",
    email: "E-mail",
    password: "Senha",
    confirmPassword: "Confirmar senha",
    newPassword: "Nova senha",
    showPassword: "Mostrar",
    hidePassword: "Ocultar",
    emailPlaceholder: "voce@exemplo.com",
    passwordHint: "Use no mínimo 8 caracteres, com uma letra e um número.",
    submitSignIn: "Entrar",
    submitSignUp: "Criar conta",
    forgotPassword: "Esqueceu a senha?",
    forgotIntro: "Digite seu e-mail e enviamos um link para redefinir a senha.",
    sendReset: "Enviar link",
    resetSent: "Se esse e-mail tiver uma conta, enviamos um link para redefinir a senha.",
    emailTaken: "Já existe uma conta com esse e-mail.",
    sendRecovery: "Enviar link para redefinir a senha",
    backToSignIn: "Voltar para entrar",
    resetTitle: "Redefinir senha",
    resetIntro: "Escolha uma nova senha.",
    linkExpired:
      "Esse link expirou ou não é válido. Digite seu e-mail e enviamos outro.",
    confirmTitle: "Confira seu e-mail",
    confirmIntro:
      "Enviamos um código de 6 dígitos para {email}. Digite-o para confirmar o e-mail e entrar.",
    confirmNeedCode: "Sua conta está pronta. Envie um código para {email} e digite-o aqui.",
    code: "Código",
    submitCode: "Confirmar e-mail",
    resendCode: "Enviar outro código",
    codeSent: "Enviamos outro código.",
    differentEmail: "Usar outro e-mail",
    errors: {
      missing_name: "Digite seu nome.",
      name_too_long: "Use um nome mais curto.",
      invalid_name: "O nome não pode ter esses caracteres.",
      missing_email: "Digite um e-mail.",
      invalid_email: "Digite um e-mail válido.",
      missing_password: "Digite uma senha.",
      password_short: "Use pelo menos 8 caracteres.",
      password_long: "Use no máximo 72 caracteres.",
      password_weak: "Use uma letra e um número.",
      password_is_email: "A senha não pode ser o seu e-mail.",
      password_mismatch: "As senhas não são iguais.",
      email_taken: "Já existe uma conta com esse e-mail.",
      email_not_confirmed: "Confirme seu e-mail antes de entrar.",
      invalid_code: "Esse código está errado ou expirou.",
      wrong_sign_in: "E-mail ou senha incorretos.",
      rate_limited: "Espere um minuto e tente de novo.",
      recovery_failed: "Não foi possível enviar o e-mail. Tente de novo.",
      reset_failed: "Não foi possível atualizar a senha. Tente de novo.",
      unavailable: "Algo deu errado. Tente de novo.",
    },
  },
};
