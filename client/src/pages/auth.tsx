import { useEffect, useRef, useState, forwardRef, type ComponentProps } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ErrorRegistro, useAuth } from "@/hooks/use-auth";
import { useLocation, Link } from "wouter";
import { postLoginPath, trasRegistrarse } from "@/lib/login-redirect";
import { enLaRadio } from "@/lib/incrustado";
import { useAcademiaVisible } from "@/lib/academia-visible";
import { paisProbable } from "@/lib/pais-probable";
import { usuarioDesde, usuarioQueTrae } from "@/lib/usuario-sugerido";
import { Recorrido } from "@/components/academia/recorrido";

/** El enlace a entrar o a registrarse conserva a dónde volver (?redirect=). */
function conVuelta(ruta: string): string {
  const r = typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("redirect");
  return r ? `${ruta}?redirect=${encodeURIComponent(r)}` : ruta;
}
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowRight, Check, Loader2, Eye, EyeOff } from "lucide-react";
import { LogoIcon } from "@/components/LogoIcon";
import { SelectorIdiomaEnEsquina } from "@/components/SelectorIdioma";
import { ROLES, MINISTRY_COUNTRIES } from "@shared/schema";

import { withAccents } from "@shared/labels";
// Campo de contraseña con botón para mostrarla. El botón no envía el formulario
// (type="button") y se anuncia a los lectores de pantalla.
const PasswordInput = forwardRef<HTMLInputElement, ComponentProps<typeof Input>>(
  function PasswordInput({ className, ...props }, ref) {
    const [visible, setVisible] = useState(false);
    return (
      <div className="relative">
        <Input ref={ref} {...props} type={visible ? "text" : "password"} className={`pr-12 ${className ?? ""}`} />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute inset-y-0 right-0 flex items-center px-3.5 text-muted-foreground hover:text-foreground"
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          title={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          data-testid="button-toggle-password"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    );
  },
);

const loginSchema = z.object({
  username: z.string().trim().min(1, "Escribe tu usuario o tu correo"),
  password: z.string().min(1, "Escribe tu contraseña"),
  remember: z.boolean(),
});

/** Lo que había escrito al registrarse, sin la contraseña: si esa cuenta no era la suya, no lo escribe otra vez. */
type Borrador = Partial<Omit<z.input<typeof registerSchema>, "password">>;
function borradorQueTrae(): Borrador | undefined {
  const d: unknown = typeof window === "undefined" ? null : window.history.state?.borrador;
  return d && typeof d === "object" ? d : undefined;
}

export function LoginPage() {
  const { login, isLoggingIn, user } = useAuth();
  const [, setLocation] = useLocation();
  // quien viene de «¿Ya tenías una cuenta?» o de crear su contraseña trae el usuario: solo le falta la contraseña
  const [suUsuario] = useState(usuarioQueTrae);
  const [borrador] = useState(borradorQueTrae);

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: suUsuario, password: "", remember: true },
  });

  // Redirección segura: fuera del render para no romper los hooks de React.
  // Vuelve a la página de la que vino (?redirect=), si era de la propia web.
  useEffect(() => {
    // (toma el lugar de esta página: «Volver» no regresa a un formulario que ya no hace falta)
    if (user) setLocation(postLoginPath(), { replace: true });
  }, [user, setLocation]);

  if (user) return null;

  function onSubmit(data: z.infer<typeof loginSchema>) {
    login(data);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <SelectorIdiomaEnEsquina />
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <LogoIcon className="w-10 h-10 mx-auto mb-2" />
          <CardTitle className="text-2xl font-bold" data-testid="text-login-title">Iniciar sesión</CardTitle>
          <CardDescription>{suUsuario ? "Escribe tu contraseña. Si no la recuerdas, toca «¿Olvidaste tu contraseña?»." : "Entra con tu usuario o con tu correo."}</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Usuario o correo</FormLabel>
                    <FormControl>
                      <Input
                        className="h-12"
                        placeholder="Tu usuario o tu correo"
                        autoComplete="username"
                        autoCapitalize="none"
                        spellCheck={false}
                        {...field}
                        data-testid="input-username"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between">
                      <FormLabel>Contraseña</FormLabel>
                      <Link href="/forgot-password" state={{ usuario: form.watch("username") }} className="inline-flex min-h-11 items-center text-sm text-primary hover:underline">
                        ¿Olvidaste tu contraseña?
                      </Link>
                    </div>
                    <FormControl>
                      <PasswordInput
                        className="h-12"
                        placeholder="Tu contraseña"
                        autoComplete="current-password"
                        {...field}
                        data-testid="input-password"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="remember"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-2 space-y-0">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={(v) => field.onChange(v === true)}
                        data-testid="checkbox-remember"
                      />
                    </FormControl>
                    <FormLabel className="font-normal cursor-pointer">
                      Recordarme en este dispositivo
                    </FormLabel>
                  </FormItem>
                )}
              />
              <Button type="submit" size="lg" className="w-full h-12 text-base" disabled={isLoggingIn} data-testid="button-login">
                {isLoggingIn ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Entrar
              </Button>
            </form>
          </Form>
        </CardContent>
        <CardFooter className="flex flex-col gap-2 text-center text-sm text-muted-foreground">
          <p>¿Todavía no tienes cuenta?</p>
          <Link href={conVuelta("/registro")} state={{ borrador }} replace className="w-full" data-testid="link-to-register">
            <Button variant="outline" size="lg" className="w-full h-12 text-base" tabIndex={-1}>Crear mi cuenta gratis</Button>
          </Link>
          <Link href={enLaRadio() ? "/juegos" : "/"} className="text-xs hover:text-foreground">
            {enLaRadio() ? "Volver a los juegos" : "Volver al inicio"}
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}

const registerSchema = z.object({
  displayName: z.string().trim().min(1, "Escribe tu nombre"),
  email: z.string().trim().email("Correo electrónico no válido"),
  phone: z.string().trim().min(7, "Escribe tu teléfono"),
  country: z.string().optional(),
  username: z.string().trim().min(3, "Mínimo 3 caracteres"),
  password: z.string().min(8, "Mínimo 8 caracteres"),
  role: z.string().default("miembro"),
});

/** Cómo se registra cada quien: lo aprueba la Administración, y la academia se abre igual para todos. */
const TIPOS = [
  { id: "miembro", texto: "Soy parte del ministerio o quiero serlo." },
  { id: "usuario", texto: "Quiero usar los recursos y estudiar, sin ser miembro." },
  { id: "obrero", texto: "Sirvo como maestro o líder. La Administración lo aprueba." },
] as const;

/**
 * El usuario sale del nombre: si ya existe, casi siempre es la misma persona, que no recordaba su cuenta. Se le pregunta
 * antes de crear otra (26-dic: hasta entonces se creaba otra sin decir nada, y una hermana terminó con tres).
 */
function YaHayCuenta({ alEntrar, alSeguir }: { alEntrar: () => void; alSeguir: () => void }) {
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => {
    caja.current?.focus({ preventScroll: true });
    caja.current?.scrollIntoView({ block: "center" });
    // sale donde estaba «Crear mi cuenta»: un segundo toque seguido no contesta la pregunta sin haberla leído
    const frenar = (e: Event) => { e.preventDefault(); e.stopPropagation(); };
    const soltar = () => document.removeEventListener("click", frenar, true);
    document.addEventListener("click", frenar, true);
    const t = setTimeout(soltar, 800);
    return () => { clearTimeout(t); soltar(); };
  }, []);
  return (
    <div ref={caja} tabIndex={-1} role="alert" className="rounded-2xl border-2 border-primary/50 bg-primary/5 p-4 text-center outline-none" data-testid="ya-hay-cuenta">
      <h2 className="text-lg font-bold">¿Ya tenías una cuenta?</h2>
      <p className="mt-1 mb-4 text-[15px] text-muted-foreground">Hay una con ese nombre. Si es tuya, entra con ella y sigues donde te quedaste.</p>
      <button type="button" className="boton-dorado" onClick={alEntrar} data-testid="button-es-mia"><span>Sí, entrar con mi cuenta</span> <ArrowRight aria-hidden /></button>
      <Button type="button" variant="outline" size="lg" className="mt-3 h-12 w-full text-base" onClick={alSeguir} data-testid="button-crear-otra">No, crear una nueva</Button>
    </div>
  );
}

/**
 * Crear la cuenta (24-dic, pedido de Luis: «que sea fácil el ingresar a un usuario»): los datos en el orden en que se
 * dicen, el usuario y el país ya propuestos y, al terminar, la inscripción en la academia (lib/login-redirect.ts).
 */
export function RegisterPage() {
  const { register, isRegistering, user } = useAuth();
  const [, setLocation] = useLocation();
  const conAcademia = useAcademiaVisible();
  // los cuatro pasos salen cuando al terminar se sigue en la academia
  const [destino] = useState(postLoginPath);
  const aLaAcademia = conAcademia && !enLaRadio() && (destino === "/" || /^\/academia(?![\w-])/.test(destino));
  const enviado = useRef(false);
  const usuarioPropio = useRef(false);
  const [libre, setLibre] = useState<{ usuario: string; ocupado: string | null } | null>(null);
  const [yaHay, setYaHay] = useState<{ usuario: string; libre: string } | null>(null);
  const [cambiarTipo, setCambiarTipo] = useState(false);

  const form = useForm<z.input<typeof registerSchema>, unknown, z.output<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: { username: "", password: "", displayName: "", role: "miembro", country: paisProbable(), phone: "", email: "", ...borradorQueTrae() },
  });

  // Redirección segura: fuera del render para no romper los hooks de React. Toma el lugar de esta página: «Volver» no
  // regresa a un formulario que ya no hace falta. Quien ya tenía la sesión abierta no pasa por la inscripción.
  useEffect(() => {
    if (user) setLocation(enviado.current ? trasRegistrarse(conAcademia && !enLaRadio()) : destino, { replace: true });
  }, [user, setLocation, conAcademia, destino]);

  if (user) return null;

  async function onSubmit(data: z.output<typeof registerSchema>) {
    enviado.current = true;
    setLibre(null);
    try {
      await register(data);
    } catch (fallo) {
      enviado.current = false;
      if (!(fallo instanceof ErrorRegistro) || fallo.campo !== "username") return;
      const { ocupado, sugerencia } = fallo;
      if (ocupado && sugerencia && !usuarioPropio.current) {
        setYaHay({ usuario: data.username, libre: sugerencia });
        return;
      }
      setLibre(sugerencia ? { usuario: sugerencia, ocupado: ocupado ? data.username : null } : null);
      form.setError("username", { message: fallo.message }, { shouldFocus: true });
    }
  }

  // va a entrar con esa cuenta; si no era la suya, al volver encuentra lo que escribió y el usuario libre
  function entrarCon(usuario: string, libre: string) {
    const { password: _clave, ...borrador } = form.getValues();
    setLocation(conVuelta("/login"), { replace: true, state: { usuario, borrador: { ...borrador, username: libre } } });
  }
  function crearOtra(usuario: string) {
    form.setValue("username", usuario);
    setYaHay(null);
    void form.handleSubmit(onSubmit)();
  }

  const tipo = form.watch("role") ?? "miembro";
  return (
    <div className="min-h-screen bg-muted/30 lg:grid lg:grid-cols-2">
      <SelectorIdiomaEnEsquina />
      {aLaAcademia && (
        <aside className="relative overflow-hidden bg-[#33204d] text-white lg:sticky lg:top-0 lg:h-screen lg:flex lg:flex-col lg:justify-center">
          <img
            src="/academia/portada/v1/entrada.webp" alt="" width={860} height={440}
            className="w-full h-28 sm:h-44 lg:h-auto lg:aspect-[860/440] object-cover object-[50%_18%]"
          />
          <div className="hidden lg:block p-10 xl:p-14">
            <h2 className="text-4xl font-extrabold leading-tight tracking-tight">Estudia la Biblia en la Academia Avivando el Fuego</h2>
            <ul className="mt-6 grid gap-3 text-lg">
              {["Lecciones para leer o escuchar", "Prácticas y exámenes que se corrigen al instante", "Certificados de cada nivel", "Es gratis y a tu ritmo"].map((x) => (
                <li key={x} className="flex items-center gap-3"><Check className="h-5 w-5 shrink-0 text-[#ffdb99]" aria-hidden /> <span>{x}</span></li>
              ))}
            </ul>
          </div>
        </aside>
      )}
      <main className={`px-4 pb-12 ${aLaAcademia ? "lg:py-12" : "flex min-h-screen items-center justify-center lg:col-span-2 py-8"}`}>
        <Card className={`w-full max-w-xl mx-auto ${aLaAcademia ? "relative -mt-6 lg:mt-0" : ""}`}>
          <CardHeader className="text-center px-4 sm:px-6 pb-4">
            {!aLaAcademia && <LogoIcon className="w-10 h-10 mx-auto mb-2" />}
            <CardTitle className="text-2xl font-bold" data-testid="text-register-title">Crea tu cuenta gratis</CardTitle>
            <CardDescription className="text-[15px]">
              {aLaAcademia ? "Al terminar sigues con tu inscripción en la academia." : "Para ser parte de Avivando el Fuego."}
            </CardDescription>
            {aLaAcademia && <div className="pt-3"><Recorrido actual={0} /></div>}
            <p className="text-sm text-muted-foreground pt-1">
              ¿Ya tienes cuenta?{" "}
              <Link href={conVuelta("/login")} replace className="inline-flex items-center min-h-11 text-primary hover:underline font-semibold" data-testid="link-to-login">
                Entra aquí
              </Link>
            </p>
          </CardHeader>
          <CardContent className="px-4 sm:px-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="displayName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre y apellido</FormLabel>
                      <FormControl>
                        <Input
                          className="h-12" placeholder="Tu nombre completo" autoComplete="name" {...field}
                          onChange={(e) => {
                            field.onChange(e);
                            setYaHay(null);
                            if (!usuarioPropio.current) form.setValue("username", usuarioDesde(e.target.value), { shouldValidate: form.formState.isSubmitted });
                          }}
                          data-testid="input-display-name"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Correo electrónico</FormLabel>
                      <FormControl>
                        <Input className="h-12" type="email" inputMode="email" placeholder="tu@correo.com" autoComplete="email" autoCapitalize="none" {...field} data-testid="input-email" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Teléfono o WhatsApp</FormLabel>
                        <FormControl>
                          <Input className="h-12" type="tel" inputMode="tel" placeholder="+1 512 555 0123" autoComplete="tel" {...field} data-testid="input-phone" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="country"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>País</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="h-12" data-testid="select-country">
                              <SelectValue placeholder="Selecciona tu país" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {MINISTRY_COUNTRIES.map(c => (
                              <SelectItem key={c} value={c} data-testid={`option-country-${c}`}>{withAccents(c)}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="username"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Usuario</FormLabel>
                        <FormControl>
                          <Input
                            className="h-12"
                            placeholder="Elige un usuario"
                            autoComplete="username"
                            autoCapitalize="none"
                            spellCheck={false}
                            {...field}
                            onChange={(e) => {
                              usuarioPropio.current = e.target.value.trim() !== "";
                              setLibre(null);
                              setYaHay(null);
                              field.onChange(e);
                            }}
                            data-testid="input-username"
                          />
                        </FormControl>
                        {!libre && <FormDescription>Con él, o con tu correo, vas a entrar.</FormDescription>}
                        <FormMessage />
                        {libre && (
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              className="inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 text-sm font-semibold hover:border-primary"
                              onClick={() => {
                                form.setValue("username", libre.usuario);
                                form.clearErrors("username");
                                setLibre(null);
                              }}
                              data-testid="button-usuario-libre"
                            >
                              <Check className="h-4 w-4 text-emerald-600" aria-hidden /> <span>Usar</span> <b translate="no">{libre.usuario}</b>
                            </button>
                            {libre.ocupado && (
                              <button
                                type="button"
                                className="inline-flex min-h-11 items-center px-2 text-sm font-semibold underline underline-offset-4"
                                onClick={() => entrarCon(libre.ocupado!, libre.usuario)}
                                data-testid="button-es-mio"
                              >
                                Es mío: entrar
                              </button>
                            )}
                          </div>
                        )}
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Contraseña</FormLabel>
                        <FormControl>
                          <PasswordInput
                            className="h-12"
                            placeholder="Mínimo 8 caracteres"
                            autoComplete="new-password"
                            {...field}
                            data-testid="input-password"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {cambiarTipo ? (
                  <fieldset className="space-y-2" data-testid="select-role">
                    <legend className="text-sm font-medium">¿Cómo te registras?</legend>
                    {TIPOS.map((x) => (
                      <label key={x.id} className={`flex min-h-12 cursor-pointer items-start gap-3 rounded-xl border p-3 ${tipo === x.id ? "border-primary bg-primary/5" : "hover:border-primary/60"}`}>
                        <input type="radio" value={x.id} {...form.register("role")} className="mt-1 h-4 w-4 accent-[hsl(var(--primary))]" data-testid={`option-${x.id}`} />
                        <span className="text-sm">
                          <b className="block">{ROLES[x.id]}</b>
                          <span className="text-muted-foreground">{x.texto}</span>
                        </span>
                      </label>
                    ))}
                  </fieldset>
                ) : (
                  <p className="text-sm text-muted-foreground" data-testid="tipo-registro">
                    <span>Te registras como</span> <b className="text-foreground">{ROLES[tipo as keyof typeof ROLES]}</b>.{" "}
                    <button type="button" onClick={() => setCambiarTipo(true)} className="inline-flex min-h-11 items-center font-semibold text-primary hover:underline" data-testid="button-cambiar-tipo">
                      ¿Eres maestro o líder? Cámbialo
                    </button>
                  </p>
                )}

                {yaHay ? (
                  <YaHayCuenta alEntrar={() => entrarCon(yaHay.usuario, yaHay.libre)} alSeguir={() => crearOtra(yaHay.libre)} />
                ) : (
                  <button type="submit" className="boton-dorado" disabled={isRegistering} data-testid="button-register">
                    {isRegistering ? <Loader2 className="animate-spin" aria-hidden /> : null}
                    <span>{aLaAcademia ? "Crear mi cuenta y seguir" : "Crear mi cuenta"}</span>
                    {!isRegistering && <ArrowRight aria-hidden />}
                  </button>
                )}
                <p className="text-xs text-muted-foreground text-center" data-testid="text-register-terms">
                  Al crear tu cuenta aceptas los{" "}
                  <Link href="/terminos" className="text-primary hover:underline">Términos y normas de la comunidad</Link>{" "}
                  y la <Link href="/privacidad" className="text-primary hover:underline">Política de privacidad</Link>.
                </p>
              </form>
            </Form>
          </CardContent>
          <CardFooter className="justify-center text-center text-sm text-muted-foreground">
            <Link href={enLaRadio() ? "/juegos" : "/"} className="inline-flex min-h-11 items-center hover:text-foreground">
              {enLaRadio() ? "Volver a los juegos" : "Volver al inicio"}
            </Link>
          </CardFooter>
        </Card>
      </main>
    </div>
  );
}
