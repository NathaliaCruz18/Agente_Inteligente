import { Bar, BarChart, XAxis, YAxis, CartesianGrid } from "recharts";
import { ChartContainer, type ChartConfig } from "arxatec-ui";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Button,
} from "arxatec-ui";
import { useTitle } from "@/hooks";
import { useEffect } from "react";

// Datos del gráfico de uso diario (enero 1-30)
const chartData = [
  { date: "Jan 1", spend: 3.2 },
  { date: "Jan 2", spend: 7.8 },
  { date: "Jan 3", spend: 2.1 },
  { date: "Jan 4", spend: 12.5 },
  { date: "Jan 5", spend: 5.4 },
  { date: "Jan 6", spend: 18.9 },
  { date: "Jan 7", spend: 4.7 },
  { date: "Jan 8", spend: 15.3 },
  { date: "Jan 9", spend: 9.6 },
  { date: "Jan 10", spend: 22.1 },
  { date: "Jan 11", spend: 6.8 },
  { date: "Jan 12", spend: 14.2 },
  { date: "Jan 13", spend: 8.5 },
  { date: "Jan 14", spend: 19.7 },
  { date: "Jan 15", spend: 3.9 },
  { date: "Jan 16", spend: 11.4 },
  { date: "Jan 17", spend: 16.8 },
  { date: "Jan 18", spend: 5.2 },
  { date: "Jan 19", spend: 20.3 },
  { date: "Jan 20", spend: 7.1 },
  { date: "Jan 21", spend: 13.6 },
  { date: "Jan 22", spend: 4.3 },
  { date: "Jan 23", spend: 17.9 },
  { date: "Jan 24", spend: 10.7 },
  { date: "Jan 25", spend: 24.2 },
  { date: "Jan 26", spend: 6.4 },
  { date: "Jan 27", spend: 15.8 },
  { date: "Jan 28", spend: 9.3 },
  { date: "Jan 29", spend: 21.5 },
  { date: "Jan 30", spend: 8.6 },
];

const chartConfig = {
  spend: {
    label: "Gasto Acumulado",
    color: "#60a5fa",
  },
} satisfies ChartConfig;

// Datos de la tabla de uso
const usageData = [
  {
    description: "Uso de agente (sin investigación)",
    user: "yerik05vh@gmail.com",
    credits: "0,15",
    agent: "light",
    date: "03/01/2026 19:53",
  },
  {
    description: "Uso de agente",
    user: "yerik05vh@gmail.com",
    credits: "0,50",
    agent: "light",
    date: "03/01/2026 19:52",
  },
  {
    description: "Uso de agente (reintento)",
    user: "yerik05vh@gmail.com",
    credits: "-",
    agent: "light",
    date: "03/01/2026 16:52",
  },
  {
    description: "Uso de agente (reintento)",
    user: "yerik05vh@gmail.com",
    credits: "-",
    agent: "light",
    date: "01/01/2026 22:28",
  },
  {
    description: "Uso de agente (sin investigación)",
    user: "yerik05vh@gmail.com",
    credits: "0,15",
    agent: "light",
    date: "01/01/2026 22:28",
  },
  {
    description: 'Archivo "CONVENIO DE DIVORCIO CON BIENES COMPARTIDOS"',
    user: "yerik05vh@gmail.com",
    credits: "0,20",
    agent: "-",
    date: "01/01/2026 19:25",
  },
];

export default function ViewSettingsSuscriptionPage() {
  const { changeTitle } = useTitle();

  useEffect(() => {
    changeTitle("Mi suscripción - Arxatec");
  }, []);
  return (
    <div className="space-y-2 w-full min-w-0 max-w-4xl mx-auto">
      <h1 className="text-base font-normal text-primary mb-4">
        Mi suscripción
      </h1>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-2">
        {/* Plan Pro+ */}
        <div className="p-4 border rounded-md bg-card">
          <div className="flex items-center justify-start gap-2">
            <h3 className="text-base font-normal">Pro+</h3>
            <p className="text-sm text-muted-foreground">$60/mo.</p>
          </div>
          <p className="text-sm text-muted-foreground">
            Obtén 3x más uso que Pro, desbloquea límites más altos en Agent y
            más.
          </p>
          <div className="mt-4">
            <Button className="w-fit" variant="outline" size="sm">
              Actualizar a Pro+
            </Button>
          </div>
        </div>

        {/* Plan Ultra */}
        <div className="p-4 border rounded-md bg-card">
          <div className="flex items-center justify-start gap-2">
            <h3 className="text-base font-normal">Ultra</h3>
            <p className="text-sm text-muted-foreground">$200/mo.</p>
          </div>
          <p className="text-sm text-muted-foreground">
            Obtén el máximo valor con límites de uso 20x y acceso anticipado a
            funciones avanzadas.
          </p>
          <div className="mt-4">
            <Button className="w-fit" variant="outline" size="sm">
              Actualizar a Ultra
            </Button>
          </div>
        </div>
      </div>

      {/* Gráfico de Uso Diario */}
      <div className="py-4 border rounded-md bg-card overflow-hidden w-full max-w-full">
        <div className="px-4">
          <h3 className="text-base font-normal">Gasto límite acumulado</h3>
          <p className="text-sm text-muted-foreground">
            Obtén el máximo valor con límites de uso 20x y acceso anticipado a
            funciones avanzadas.
          </p>
        </div>
        <div className="w-full px-2 sm:px-4">
          <ChartContainer
            config={chartConfig}
            className="h-[250px] w-full mt-4"
          >
            <BarChart
              accessibilityLayer
              data={chartData}
              margin={{ top: 0, right: 8, left: 8, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={60}
              />
              <YAxis
                label={{
                  value: "Gasto Acumulado",
                  angle: -90,
                  position: "insideLeft",
                }}
                tick={{ fontSize: 12 }}
              />
              <Bar
                dataKey="spend"
                fill="var(--color-spend)"
                radius={4}
                name="Gasto"
              />
            </BarChart>
          </ChartContainer>
        </div>
      </div>

      <div className="py-4 border rounded-md bg-card overflow-hidden w-full max-w-full">
        <div className="px-4 mb-4">
          <h3 className="text-base font-normal">Historial de uso</h3>
          <p className="text-sm text-muted-foreground">
            Detalle de los créditos consumidos en tus últimas actividades.
          </p>
        </div>
        <div className="w-full max-w-full border-t">
          <div className="w-full">
            <Table
              className="table-fixed w-full"
              classNameFather="!border-0 !rounded-none !bg-transparent"
            >
              <TableHeader>
                <TableRow className="px-4">
                  <TableHead className="w-[30%] truncate">
                    Descripción
                  </TableHead>
                  <TableHead className="w-[35%] truncate">Usuario</TableHead>
                  <TableHead className="w-[10%] truncate">Créditos</TableHead>
                  <TableHead className="w-[10%] truncate">Agente</TableHead>
                  <TableHead className="w-[15%] truncate">Fecha</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="px-4">
                {usageData.map((row, index) => (
                  <TableRow key={index}>
                    <TableCell className="truncate">
                      {row.description}
                    </TableCell>
                    <TableCell className="truncate">{row.user}</TableCell>
                    <TableCell className="truncate">{row.credits}</TableCell>
                    <TableCell className="truncate">{row.agent}</TableCell>
                    <TableCell className="truncate">{row.date}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  );
}
