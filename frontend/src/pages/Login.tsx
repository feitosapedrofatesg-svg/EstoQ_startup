import { traduzir } from "../lib/i18n";
import { useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../store/auth";
import { Field, Input, Button } from "../components/UI";
import { ApiError } from "../lib/api";
import { Icon } from "../components/Icon";
import { GoogleButton } from "../components/GoogleButton";
import { LinksPublicos } from "../components/PaginaPublica";

export function Login() {
  const { login } = useAuth();
  const location = useLocation();
  const prefilled = (location.state as { email?: string } | null)?.email ?? "";
  const [email, setEmail] = useState(prefilled);
  const [senha, setSenha] = useState("");
  const [senhaVisivel, setSenhaVisivel] = useState(false);
  const [error, setError] = useState<string | null>(() => {
    const resultado = new URLSearchParams(location.search).get("google");
    if (resultado === "cancelado") return "Acesso com Google cancelado. Você pode tentar novamente.";
    if (resultado === "sessao") return "A sessão do EstoQ não carregou após o retorno do Google. Tente entrar com Google novamente.";
    if (resultado === "erro") return "Não foi possível concluir o acesso com Google. Tente novamente ou entre com e-mail e senha.";
    return null;
  });
  const [loading, setLoading] = useState(false);
  const [emailPendente, setEmailPendente] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !senha) {
      setError(traduzir("Informe o e-mail e a senha para entrar."));
      return;
    }
    setLoading(true);
    setError(null);
    setEmailPendente(false);
    try {
      await login(email.trim().toLowerCase(), senha);
    } catch (err) {
      if (err instanceof ApiError) {
        setEmailPendente(err.motive === "EMAIL_NAO_CONFIRMADO");
        if ([502, 503, 504].includes(err.status)) {
          setError(traduzir("Serviço de acesso temporariamente indisponível. Tente novamente mais tarde."));
        } else if (err.status === 429) {
          setError(traduzir("Muitas tentativas de acesso. Espere alguns minutos e tente novamente."));
        } else if (err.status === 401) {
          setError(traduzir("E-mail ou senha incorretos."));
        } else {
          setError(err.message);
        }
      } else {
        setError(traduzir("Não foi possível entrar. Tente novamente."));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login login--page">
      <Link to="/" className="login__side" aria-label={traduzir("Voltar ao site")}>
        <video
          className="login__video"
          src="/login-kitchen.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          tabIndex={-1}
        />
        <span className="login__back" aria-hidden="true">
          <Icon name="chevron-left" size={16} />
          {traduzir("Voltar ao site")}
        </span>
        <div className="login__message">
          <p className="login__message-title">{" "}{traduzir("Menos desperdício, mais lucro.")}{" "}</p>
          <p className="login__message-copy">{" "}{traduzir("O estoque e o CMV da sua cozinha em um só lugar.")}{" "}</p>
          <p className="login__message-brand">{" "}{traduzir("estoQ · feito para quem cozinha de verdade")}{" "}</p>
        </div>
      </Link>

      <main className="login__panel">
        <form className="login__form" onSubmit={submit} noValidate>
          <h1 className="login__title">{" "}{traduzir("Entrar")}{" "}</h1>
          <p className="login__subtitle">
            {" "}{traduzir("Use o cadastro da sua equipe. Cada cozinha acessa com seu próprio perfil.")}{" "}</p>

          {error && (
            <div className="login__error" role="alert">
              <Icon name="alert-circle" size={18} />
              {traduzir(error)}
            </div>
          )}

          <GoogleButton />

          <Field label={traduzir("E-mail")} htmlFor="login-email" required>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={traduzir("voce@restaurante.com")}
            />
          </Field>

          <Field label={traduzir("Senha")} htmlFor="login-senha" required>
            <div className="login__password-wrap">
              <Input
                id="login-senha"
                type={senhaVisivel ? "text" : "password"}
                autoComplete="current-password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder={traduzir("Sua senha de acesso")}
              />
              <button
                type="button"
                className="login__password-toggle btn--raised"
                aria-label={senhaVisivel ? traduzir("Ocultar senha") : traduzir("Mostrar senha")}
                aria-pressed={senhaVisivel}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setSenhaVisivel((visivel) => !visivel)}
              >
                <Icon name={senhaVisivel ? "eye-off" : "eye"} size={19} />
              </button>
            </div>
          </Field>

          <Button type="submit" block size="lg" loading={loading} className="login__submit">
            {" "}{traduzir("Entrar")}{" "}</Button>

          {emailPendente && <p className="login__signup"><Link to="/verificar-email" state={{ email }} className="login__signup-link">{" "}{traduzir("Reenviar confirmação de e-mail")}{" "}</Link></p>}

          <p className="login__signup">
            {" "}{traduzir("Sua cozinha ainda não usa o estoQ?")}{" "}
            <Link to="/registro" className="login__signup-link">
              {" "}{traduzir("Crie a conta agora")}{" "}</Link>
          </p>
        </form>
        <p className="login__foot">
          {" "}{traduzir("Problemas para entrar? Fale com o administrador da cozinha.")}{" "}</p>
        <LinksPublicos />
      </main>
    </div>
  );
}
