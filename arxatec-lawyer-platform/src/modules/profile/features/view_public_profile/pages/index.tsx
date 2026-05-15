import {
  Avatar,
  AvatarFallback,
  Button,
  Card,
  CardContent,
  Separator,
  MapView,
  Logo,
  Badge,
  AsyncBoundary,
  AvatarImage,
} from "arxatec-ui";
import { useTitle } from "@/hooks";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, Mail } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import { getPublicUser } from "../services";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/routes/routes";
import { useProfileParams } from "@/modules/profile/hooks";
import { LoadingState } from "../components";

export default function ViewPublicProfilePage() {
  const { userId } = useProfileParams();
  const navigate = useNavigate();
  const { changeTitle } = useTitle();
  const { data, isPending, isError } = useQuery({
    queryKey: ["public-profile"],
    queryFn: () => getPublicUser(userId),
    enabled: !!userId,
    retry: false,
  });

  const handleSoon = () => {
    toast.info("Proximamente disponible", {
      description:
        "Estamos trabajando en mejorar tu experiencia. Por favor, vuelve más tarde.",
    });
  };

  const sendMessage = (email: string) => {
    window.open(
      `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
        email
      )}`,
      "_blank"
    );
  };

  useEffect(() => {
    if (data && !isPending && !isError) {
      changeTitle(`${data.first_name} ${data.last_name} - Arxatec`);
    } else {
      changeTitle("Perfil - Arxatec");
    }
  }, [data, isPending, isError]);

  if (isError) {
    toast.error("No se encontro el perfil del usuario");
    navigate(ROUTES.Error.NotFound);
  }
  return (
    <div className="px-4 py-4">
      <div className=" bg-accent rounded-md py-2 px-6 w-full max-w-3xl mx-auto mb-4">
        <Logo className="w-28 h-auto text-primary mx-auto" />
      </div>
      <AsyncBoundary
        data={data}
        isError={isError}
        isLoading={isPending}
        LoadingComponent={<LoadingState />}
      >
        {(profile) => (
          <Card className="w-full max-w-3xl mx-auto ">
            <CardContent>
              <div>
                <Avatar className="size-32 ">
                  {profile.profile_image && (
                    <AvatarImage src={profile.profile_image} />
                  )}
                  <AvatarFallback>
                    {profile.first_name?.charAt(0) || ""}
                    {profile.last_name?.charAt(0) || ""}
                  </AvatarFallback>
                </Avatar>
                <h2 className="text-base font-normal text-primary w-fit mt-4">
                  {profile.first_name} {profile.last_name}
                </h2>

                <div className="flex items-center gap-2 my-2 flex-wrap w-full md:w-auto">
                  <Button
                    variant="secondary"
                    onClick={handleSoon}
                    size="sm"
                    className="w-full md:w-auto"
                  >
                    <CalendarDays className="size-4" />
                    Agendar una reunión
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => sendMessage(profile.email)}
                    size="sm"
                    className="w-full md:w-auto"
                  >
                    <Mail className="size-4" />
                    Enviar un mensaje
                  </Button>
                </div>
                {profile.biography && (
                  <p className="text-sm text-muted-foreground max-w-3xl mx-auto w-full my-2">
                    {profile.biography}
                  </p>
                )}
              </div>
              <Separator />
              <div className="py-4 space-y-2">
                {profile.specialty && (
                  <span className="block">
                    <p className="text-sm text-muted-foreground">
                      Especialidad
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline">{profile.specialty}</Badge>
                    </div>
                  </span>
                )}
                <span className="block">
                  <p className="text-sm text-muted-foreground">Contacto</p>
                  {profile.email && (
                    <p className="text-sm text-foreground">
                      Correo: {profile.email}
                    </p>
                  )}
                  {profile.phone && (
                    <p className="text-sm text-foreground">
                      Teléfono: {profile.phone}
                    </p>
                  )}
                </span>
                {profile.linkedin && (
                  <span className="block">
                    <p className="text-sm text-muted-foreground">Linkedin</p>
                    <a
                      className="text-sm text-foreground hover:underline"
                      href={profile.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {profile.linkedin}
                    </a>
                  </span>
                )}
                {profile.locations &&
                  profile.locations.latitude &&
                  profile.locations.longitude &&
                  profile.locations.full_address && (
                    <span className="block">
                      <p className="text-sm text-muted-foreground">Dirección</p>
                      <p className="text-sm text-foreground">
                        {profile.locations.full_address || "No hay dirección"}
                      </p>
                      <div className="rounded-md overflow-hidden mt-2">
                        <MapView
                          lat={profile.locations.latitude}
                          lng={profile.locations.longitude}
                          height={400}
                        />
                      </div>
                    </span>
                  )}
              </div>
            </CardContent>
          </Card>
        )}
      </AsyncBoundary>
    </div>
  );
}
