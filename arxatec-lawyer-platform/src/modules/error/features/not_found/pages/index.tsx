import { Button, Isotype, Logo } from "arxatec-ui";
import { useAuth } from "@/hooks";
import { ROUTES } from "@/routes/routes";
import { ArrowLeft, CircleQuestionMark, LogOut } from "lucide-react";

export default function NotFoundPage() {
  const { logout } = useAuth();
  const handleBack = () => {
    const path = window.location?.pathname || "";
    if (path.toLowerCase().includes("perfil")) {
      window.location.href = "/casos";
      return;
    }
    window.history.back();
  };

  const handleLogout = () => {
    logout?.();
    window.location.href = ROUTES.Auth.Login;
  };
  return (
    <div className="p-4 sm:p-8 h-screen flex flex-col justify-between">
      <div className="flex items-center justify-between">
        <button onClick={handleBack}>
          <Logo className="w-28 h-8 text-primary" />
        </button>
        <Button variant="outline" size="sm" onClick={handleLogout}>
          <LogOut className="size-4" />
          Cerrar sesión
        </Button>
      </div>

      <div className="max-w-lg mx-auto w-full flex flex-col items-center justify-center h-full">
        <div className="size-10 sm:size-14 bg-card rounded-md flex items-center justify-center">
          <CircleQuestionMark className="size-5 sm:size-7 text-foreground" />
        </div>
        <h1 className="text-4xl sm:text-6xl tracking-tight font-bold font-serif text-foreground text-center mt-8">
          Página no encontrada
        </h1>
        <p className="text-muted-foreground text-center text-sm md:text-base max-w-lg mt-4">
          La página que estás buscando no existe, por favor verifica la URL.
          Puedes regresar a la página principal pulsando el botón de abajo.
        </p>
        <Button className="mt-10" size="sm" onClick={handleBack}>
          <ArrowLeft className="size-4" />
          Regresar a la página principal
        </Button>
      </div>

      <div className="flex items-center justify-center gap-4">
        <Isotype className="size-5 text-foreground" />
        <p className="text-muted-foreground text-sm">
          Gestión de casos con <span className="text-primary">Arxatec</span>
        </p>
      </div>
    </div>
  );
}
