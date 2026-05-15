import { useState, useEffect } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  Isotype,
  type CarouselApi,
} from "arxatec-ui";
import { useDarkmode } from "@/hooks";
import { slides } from "../../constants";

export const AuthCarousel = () => {
  const { isDarkMode } = useDarkmode();
  const [api, setApi] = useState<CarouselApi>();

  useEffect(() => {
    if (!api) return;

    const timer = setInterval(() => {
      api.scrollNext();
    }, 10000);

    return () => clearInterval(timer);
  }, [api]);

  return (
    <div className="relative w-full h-full bg-card overflow-hidden flex flex-col text-primary-foreground">
      <Carousel
        setApi={setApi}
        className="w-full h-full z-10"
        opts={{
          loop: true,
        }}
      >
        <CarouselContent className="h-screen ml-0">
          {slides.map((slide) => (
            <CarouselItem key={slide.id} className="pl-0 h-full w-full">
              <div className="flex flex-col h-full relative grid-rows-[30%_70%]">
                <div className="px-16 pt-16">
                  <Isotype className="size-8 text-primary" />
                </div>
                <div className="flex-1 flex flex-col pl-16 pb-12 justify-end h-[30%]">
                  <div className="relative ">
                    <h2 className="text-4xl font-bold font-serif text-primary">
                      {slide.title}
                    </h2>
                    <p className="text-base opacity-90 max-w-md text-muted-foreground mt-2">
                      {slide.description}
                    </p>
                  </div>
                </div>

                <div className="w-full h-[70%] overflow-hidden relative rounded-md">
                  <div className="w-full h-full rounded-md overflow-hidden absolute bottom-0 -right-16 border">
                    <img
                      src={isDarkMode ? slide.imageDark : slide.image}
                      alt={slide.title}
                      className="w-full h-full object-cover object-left-top"
                    />
                  </div>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </div>
  );
};
