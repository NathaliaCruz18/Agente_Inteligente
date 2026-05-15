import { Outlet } from "react-router-dom";
import { Image, Isotype, Logo } from "arxatec-ui";
import { useDarkmode } from "@/hooks";
import { screenshots } from "@/utilities";

export default function Onboarding() {
  const { isDarkMode } = useDarkmode();

  return (
    <div className=" gap-6  w-full items-center justify-center grid grid-cols-1 md:grid-cols-[3fr_3fr] h-screen">
      <div className="p-6 md:p-10 w-full h-full">
        <div className="w-full max-w-md mx-auto h-full flex flex-col justify-center">
          <div className="w-full p-8 mx-auto max-w-md">
            <div className="bg-accent rounded-md p-2">
              <Logo className="w-24 h-8 text-primary mx-auto" />
            </div>
            <Outlet />
          </div>
        </div>
      </div>
      <div className="w-full h-full hidden overflow-hidden bg-accent md:flex flex-col  ">
        <div className="p-8">
          <Isotype className="size-8 text-primary" />
        </div>
        <h2 className="text-4xl font-bold font-serif text-primary mb-2 tracking-tight mt-4 text-center">
          Personaliza tu perfil
        </h2>
        <p className="text-base text-muted-foreground mb-8 max-w-md mx-auto text-center">
          Personaliza tu perfil para que tus clientes sepan más sobre ti. Y para
          ofrecerte una mejor experiencia.
        </p>
        <Image
          src={
            isDarkMode ? screenshots.profile.dark : screenshots.profile.light
          }
          alt="auth-background"
          classNameImage="object-top object-cover mx-auto"
          className="w-[60%] border rounded-md overflow-hidden mx-auto"
        />
      </div>
    </div>
  );
}
