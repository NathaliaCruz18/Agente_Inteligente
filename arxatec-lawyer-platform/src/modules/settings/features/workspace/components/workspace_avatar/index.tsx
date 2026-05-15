import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  ImageCropDialog,
} from "arxatec-ui";
import { Trash2, Upload } from "lucide-react";
import { getInitials } from "@/utilities";
import { useState, useRef, useEffect } from "react";
import { toast } from "sonner";

interface Props {
  workspaceName: string;
  defaultAvatar?: string | null;
  /** Cuando es true, el usuario eligió eliminar el avatar (aún sin guardar); no se debe mostrar la imagen */
  avatarRemovedByUser?: boolean;
  onAvatarChange: (file: File | null) => void;
}

export const WorkspaceAvatar: React.FC<Props> = ({
  workspaceName,
  defaultAvatar,
  avatarRemovedByUser = false,
  onAvatarChange,
}) => {
  const [isCropDialogOpen, setIsCropDialogOpen] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(
    defaultAvatar || null
  );
  const [selectedImageSrc, setSelectedImageSrc] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarKey, setAvatarKey] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (avatarRemovedByUser || (!defaultAvatar && !avatarFile)) {
      setAvatarPreview(null);
    } else if (defaultAvatar && !avatarFile) {
      setAvatarPreview(defaultAvatar);
    }
  }, [defaultAvatar, avatarFile, avatarRemovedByUser]);

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        toast.error("Por favor selecciona un archivo de imagen válido");
        event.target.value = "";
        return;
      }

      if (file.size > 2 * 1024 * 1024) {
        toast.error("La imagen debe ser menor a 2MB");
        event.target.value = "";
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImageSrc(e.target?.result as string);
        setIsCropDialogOpen(true);
      };
      reader.readAsDataURL(file);
      event.target.value = "";
    }
  };

  const handleCropComplete = (croppedImageFile: File) => {
    setAvatarFile(croppedImageFile);
    onAvatarChange(croppedImageFile);
    const reader = new FileReader();
    reader.onload = (e) => {
      setAvatarPreview(e.target?.result as string);

      setAvatarKey((prev) => prev + 1);
    };
    reader.readAsDataURL(croppedImageFile);
    setIsCropDialogOpen(false);
    setSelectedImageSrc(null);
  };

  const handleCropCancel = () => {
    setIsCropDialogOpen(false);
    setSelectedImageSrc(null);
  };

  const openFileSelector = () => {
    fileInputRef.current?.click();
  };

  const handleRemoveAvatar = () => {
    setAvatarFile(null);
    setAvatarPreview(null);
    setSelectedImageSrc(null);
    setIsCropDialogOpen(false);
    onAvatarChange(null);

    setAvatarKey((prev) => prev + 1);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <>
      <div className="flex items-center gap-4">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleAvatarChange}
          className="hidden"
        />
        <DropdownMenu>
          <DropdownMenuTrigger asChild className="p-0">
            <Button variant="ghost" size="sm">
              <Avatar key={`${avatarKey}-${avatarPreview || "no-avatar"}`}>
                {avatarPreview && <AvatarImage src={avatarPreview} />}
                <AvatarFallback>{getInitials(workspaceName)}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={openFileSelector}>
              <Upload className="size-4" /> Subir imagen
            </DropdownMenuItem>
            {avatarPreview && (
              <DropdownMenuItem
                variant="destructive"
                onClick={handleRemoveAvatar}
              >
                <Trash2 className="size-4" /> Eliminar imagen
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {selectedImageSrc && (
        <ImageCropDialog
          isOpen={isCropDialogOpen}
          onClose={handleCropCancel}
          imageSrc={selectedImageSrc}
          onCropComplete={handleCropComplete}
        />
      )}
    </>
  );
};
