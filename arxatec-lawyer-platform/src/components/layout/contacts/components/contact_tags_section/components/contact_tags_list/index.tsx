import { AsyncBoundary, Skeleton, StatusMessage } from "arxatec-ui";
import type { ContactTagFromApi } from "@/modules/contacts/features/view_contacts/services";
import { Tags } from "lucide-react";
import { ContactTagRow } from "../contact_tag_row";

interface Props {
  isPending: boolean;
  isError: boolean;
  data: ContactTagFromApi[] | undefined;
  onEditTag: (tag: ContactTagFromApi) => void;
  onDeleteTag: (tag: ContactTagFromApi) => void;
}

export const ContactTagsList: React.FC<Props> = ({
  isPending,
  isError,
  data,
  onEditTag,
  onDeleteTag,
}) => {
  return (
    <div className="mt-1">
      <AsyncBoundary
        isLoading={isPending}
        isError={isError}
        data={data}
        LoadingComponent={<Skeleton className="w-full h-10 mt-1" />}
        EmptyComponent={
          <StatusMessage
            title="Sin etiquetas"
            description="Crea una con el botón + para organizar contactos."
            color="white"
            icon={Tags}
            size="sm"
          />
        }
        ErrorComponent={
          <StatusMessage
            title="No se pudieron cargar las etiquetas"
            description="Intenta de nuevo. Si continúa, contacta a soporte."
            icon={Tags}
            size="sm"
          />
        }
      >
        {(tags) => (
          <div className="flex flex-col gap-0.5">
            {tags.map((tag) => (
              <ContactTagRow
                key={tag.id}
                tag={tag}
                onEdit={() => onEditTag(tag)}
                onDelete={() => onDeleteTag(tag)}
              />
            ))}
          </div>
        )}
      </AsyncBoundary>
    </div>
  );
};
