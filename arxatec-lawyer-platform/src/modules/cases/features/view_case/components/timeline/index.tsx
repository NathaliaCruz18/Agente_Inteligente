import { DirectoryTimeline } from "./components";

export const Timeline = () => {
  return (
    <>
      <div className="flex items-center justify-between gap-2 mb-2 flex-wrap w-full md:w-auto">
        <div>
          <h2 className="text-base font-normal text-primary">Cronología</h2>
        </div>
      </div>
      <DirectoryTimeline />
    </>
  );
};
