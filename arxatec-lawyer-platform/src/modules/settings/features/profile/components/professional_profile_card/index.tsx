import { Controller, useFormContext } from "react-hook-form";
import {
  Card,
  CardContent,
  Label,
  LocationInput,
  Slider,
  FormInput,
  FormTextarea,
} from "arxatec-ui";
import type { UpdateProfileSchemaType } from "../../types";

export const ProfessionalProfileCard = () => {
  const {
    control,
    register,
    watch,
    formState: { errors },
  } = useFormContext<UpdateProfileSchemaType>();

  const experienceValue = watch("experience") || 1;

  return (
    <Card className="mt-8">
      <CardContent>
        <div className="space-y-4">
          <FormTextarea<UpdateProfileSchemaType>
            label="Biografía"
            name="biography"
            placeholder="Ej. Soy un abogado profesional con más de 10 años de experiencia en la advocacia."
            register={register}
            errors={errors}
            optional
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput<UpdateProfileSchemaType>
              label="Licencia"
              name="license"
              placeholder="Ej. CAL-32561"
              register={register}
              errors={errors}
              optional
              size="sm"
            />
            <FormInput<UpdateProfileSchemaType>
              label="Linkedin"
              name="linkedin"
              placeholder="Ej. linkedin.com/in/juan-perez"
              register={register}
              errors={errors}
              optional
              size="sm"
            />
          </div>
          <div className=" mt-2 grid md:grid-cols-2 gap-4">
            <Controller
              name="location"
              control={control}
              render={({ field: { value, onChange } }) => (
                <LocationInput value={value} onChange={onChange} size="sm" />
              )}
            />
            <FormInput<UpdateProfileSchemaType>
              label="Especialidad"
              name="speciality"
              placeholder="Ej. Derecho laboral"
              register={register}
              errors={errors}
              optional
              size="sm"
            />
          </div>

          <div>
            <Label className="mb-2 block">Experiencia</Label>
            <Controller
              name="experience"
              control={control}
              render={({ field: { value, onChange } }) => (
                <Slider
                  value={[value || 1]}
                  max={50}
                  min={1}
                  step={1}
                  onValueChange={(vals) => onChange(vals[0])}
                />
              )}
            />
            <div className="flex items-center justify-between text-sm text-muted-foreground mt-2">
              <span>{experienceValue} años</span>
              <span>50 años</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
