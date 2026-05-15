import { Logo } from "arxatec-ui";
import { Outlet } from "react-router-dom";
import { AuthCarousel } from "./components/auth_carousel";

export default function Auth() {
  return (
    <div className=" gap-6  w-full items-center justify-center grid grid-cols-1 md:grid-cols-[3fr_3fr] h-screen">
      <div className="p-6 md:p-10 w-full h-full">
        <div className="w-full max-w-md mx-auto h-full flex flex-col justify-center">
          <div className="w-full">
            <div className=" bg-accent rounded-md py-2 px-6 w-full">
              <Logo className="w-28 h-auto text-primary mx-auto" />
            </div>
            <div className="flex flex-col gap-6 mt-8">
              <Outlet />
            </div>
          </div>
        </div>
      </div>
      <div className="w-full h-full hidden md:block overflow-hidden">
        <AuthCarousel />
      </div>
    </div>
  );
}
