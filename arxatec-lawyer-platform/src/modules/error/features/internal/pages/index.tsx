import { useRouteError, isRouteErrorResponse, Link } from "react-router-dom";
import { Button, Isotype, Logo } from "arxatec-ui";
import { useAuth } from "@/hooks";
import { ROUTES } from "@/routes/routes";
import { ArrowLeft, RefreshCw, AlertTriangle, LogOut } from "lucide-react";

export default function InternalErrorPage() {
  const error = useRouteError();
  const { logout } = useAuth();

  console.error("Error capturado:", error);

  const handleLogout = () => {
    logout?.();
    window.location.href = ROUTES.Auth.Login;
  };

  const ErrorContent = ({
    title,
    description,
  }: {
    title: string;
    description: string;
  }) => (
    <>
      <div className="size-10 sm:size-14 bg-card rounded-md flex items-center justify-center">
        <AlertTriangle className="size-5 sm:size-7 text-foreground" />
      </div>
      <h1 className="text-4xl sm:text-6xl tracking-tight font-bold font-serif text-foreground text-center mt-8">
        {title}
      </h1>
      <p className="text-muted-foreground text-center text-sm md:text-base max-w-lg mt-4">
        {description}
      </p>
      <div className="flex flex-col sm:flex-row gap-3 mt-10">
        <Button size="sm" onClick={() => window.location.reload()}>
          <RefreshCw className="size-4" />
          Recargar página
        </Button>
        <Button variant="outline" size="sm" asChild>
          <Link to="/">
            <ArrowLeft className="size-4" />
            Ir al inicio
          </Link>
        </Button>
      </div>
    </>
  );

  return (
    <div className="p-4 sm:p-8 h-screen flex flex-col justify-between">
      <div className="flex items-center justify-between">
        <Link to="/">
          <Logo className="w-28 h-8 text-primary" />
        </Link>
        <Button variant="outline" size="sm" onClick={handleLogout}>
          <LogOut className="size-4" />
          Cerrar sesión
        </Button>
      </div>

      <div className="max-w-lg mx-auto w-full flex flex-col items-center justify-center h-full">
        {isRouteErrorResponse(error) ? (
          <ErrorContent
            title={`${error.status}`}
            description={
              typeof error.data === "string"
                ? error.data
                : error.data?.message ||
                  error.statusText ||
                  "Ha ocurrido un error en la aplicación."
            }
          />
        ) : (
          <>
            <div className="size-10 sm:size-14 bg-card rounded-md flex items-center justify-center">
              <AlertTriangle className="size-5 sm:size-7 text-foreground" />
            </div>
            <h1 className="text-4xl sm:text-6xl tracking-tight font-bold font-serif text-foreground text-center mt-8">
              Error inesperado
            </h1>
            <p className="text-muted-foreground text-center text-sm md:text-base max-w-lg mt-4">
              Ha ocurrido un error inesperado en la aplicación. Por favor,
              intenta recargar la página o contacta soporte si el problema
              persiste.
            </p>
            {process.env.NODE_ENV === "development" && (
              <div className="mt-6 p-4 bg-card rounded-md border border-border text-left overflow-auto max-h-48 w-full">
                <p className="text-sm font-mono text-foreground">
                  {(error as Error)?.message || "Error desconocido"}
                </p>
              </div>
            )}
            <div className="flex flex-col sm:flex-row gap-3 mt-10">
              <Button size="sm" onClick={() => window.location.reload()}>
                <RefreshCw className="size-4" />
                Recargar página
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link to="/">
                  <ArrowLeft className="size-4" />
                  Ir al inicio
                </Link>
              </Button>
            </div>
          </>
        )}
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
