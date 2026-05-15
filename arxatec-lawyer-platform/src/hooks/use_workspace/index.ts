import { useEffect, useState } from "react";
import { generatePath } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getWorkspace } from "@/services/workspace";
import { ROUTES, RouteHelpers } from "@/routes/routes";
import { useWorkspaceStore } from "@/store";
import type { WorkspaceState } from "@/types";
import { LOCAL_STORAGE_KEYS } from "@/constants";
import { useWorkspaceId } from "../use_workspace_id";
import { useLoadFirstWorkspace } from "@/hooks";
import { type ApiError } from "@/interceptors";

export const useWorkspace = () => {
  const token =
    typeof window !== "undefined"
      ? window.localStorage.getItem(LOCAL_STORAGE_KEYS.TOKEN_AUTH)
      : null;

  const [workspaceLocalStorage, setWorkspaceLocalStorage] =
    useState<WorkspaceState | null>(() => {
      if (typeof window === "undefined") return null;
      try {
        return JSON.parse(
          window.localStorage.getItem(LOCAL_STORAGE_KEYS.WORKSPACE_AUTH) ||
          "null"
        );
      } catch {
        return null;
      }
    });

  const workspaceStore = useWorkspaceStore((s) => s.workspace);
  const setWorkspace = useWorkspaceStore((s) => s.setWorkspace);
  const deleteWorkspace = useWorkspaceStore((s) => s.deleteWorkspace);

  const { workspaceId: workspaceIdFromParams } = useWorkspaceId();
  const { loadFirstWorkspace } = useLoadFirstWorkspace();

  // Si no hay token pero hay workspace persistido, limpiar (regla 2)
  useEffect(() => {
    if (!token && (workspaceLocalStorage || workspaceStore)) {
      deleteWorkspace();
      if (typeof window !== "undefined") {
        window.localStorage.removeItem(LOCAL_STORAGE_KEYS.WORKSPACE_AUTH);
      }
    }
  }, [token, workspaceLocalStorage, workspaceStore, deleteWorkspace]);

  // Sincronizar localStorage con store
  useEffect(() => {
    if (token && workspaceLocalStorage && !workspaceStore) {
      setWorkspace(workspaceLocalStorage);
    }
  }, [token, workspaceLocalStorage, workspaceStore, setWorkspace]);

  const candidateWorkspaceId =
    workspaceIdFromParams || workspaceStore?.id || workspaceLocalStorage?.id;

  // Regla 1 y 4: si hay token y no hay workspace, cargar/crear primero
  const {
    data: bootstrapWorkspaceId,
    isLoading: isBootstrapLoading,
    isError: isBootstrapError,
    error: bootstrapError,
  } = useQuery({
    queryKey: ["workspace-bootstrap"],
    queryFn: () => loadFirstWorkspace(),
    enabled: !!token && !candidateWorkspaceId,
    retry: false,
  });

  const effectiveWorkspaceId =
    candidateWorkspaceId || bootstrapWorkspaceId || null;

  // Verificar si el workspace es válido haciendo una petición (reglas 3 y 5)
  const {
    data: workspaceData,
    isLoading: isWorkspaceLoading,
    isError: isWorkspaceError,
    error,
  } = useQuery({
    queryKey: ["workspace", effectiveWorkspaceId],
    queryFn: () => getWorkspace(effectiveWorkspaceId!),
    enabled: !!effectiveWorkspaceId && !!token,
    retry: false,
  });

  // Actualizar store y localStorage cuando se obtiene el workspace válido
  useEffect(() => {
    if (workspaceData && effectiveWorkspaceId) {
      const workspaceState: WorkspaceState = {
        id: workspaceData.id,
        name: workspaceData.name,
        avatar: workspaceData.avatar,
        rol: workspaceData.rol,
        planId: workspaceData.planId,
      };
      setWorkspace(workspaceState);
      localStorage.setItem(
        LOCAL_STORAGE_KEYS.WORKSPACE_AUTH,
        JSON.stringify(workspaceState)
      );
      setWorkspaceLocalStorage(workspaceState);
    }
  }, [workspaceData, effectiveWorkspaceId, setWorkspace]);

  // Sincronizar workspaceLocalStorage cuando cambia workspaceIdFromParams
  // Esto asegura que cuando cambia la URL, se lea el localStorage actualizado
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = JSON.parse(
          window.localStorage.getItem(LOCAL_STORAGE_KEYS.WORKSPACE_AUTH) ||
          "null"
        );
        // Solo actualizar si es diferente para evitar loops infinitos
        if (JSON.stringify(stored) !== JSON.stringify(workspaceLocalStorage)) {
          setWorkspaceLocalStorage(stored);
        }
      } catch {
        if (workspaceLocalStorage !== null) {
          setWorkspaceLocalStorage(null);
        }
      }
    }
  }, [workspaceIdFromParams]);

  const hasInconsistentState = !token && workspaceLocalStorage;

  if (hasInconsistentState) {
    return {
      workspace: null,
      workspaceId: null,
      isPending: false,
      isError: true,
      error: new Error("Estado inconsistente: workspace sin token"),
      getRouteWithWorkspace: (route: string) => route,
    };
  }

  // Priorizar workspaceData cuando está disponible y coincide con workspaceIdFromParams
  // Esto asegura que cuando cambia la URL, se use el workspace correcto inmediatamente
  const currentWorkspace: WorkspaceState | null =
    workspaceData &&
      workspaceIdFromParams &&
      workspaceData.id === workspaceIdFromParams
      ? {
        id: workspaceData.id,
        name: workspaceData.name,
        avatar: workspaceData.avatar,
        rol: workspaceData.rol,
        planId: workspaceData.planId,
      }
      : workspaceStore || workspaceLocalStorage || null;

  // Priorizar workspaceIdFromParams cuando está disponible (viene de la URL)
  const currentWorkspaceId =
    workspaceIdFromParams ||
    currentWorkspace?.id ||
    effectiveWorkspaceId ||
    null;

  const getRouteWithWorkspace = (route: string): string => {
    if (!currentWorkspaceId) return route;

    if (route === "/" || route === ROUTES.Lawyer.ViewCases) {
      return RouteHelpers.viewCases(currentWorkspaceId);
    }

    if (route.includes(":workspace_id")) {
      return generatePath(route, { workspace_id: currentWorkspaceId });
    }

    return route;
  };

  const workspaceNotFound =
    (isWorkspaceError &&
      !!effectiveWorkspaceId &&
      (error as ApiError)?.status !== 401) ||
    (!effectiveWorkspaceId &&
      isBootstrapError &&
      (bootstrapError as ApiError)?.status !== 401);

  return {
    workspace: currentWorkspace,
    workspaceId: currentWorkspaceId,
    isPending: isWorkspaceLoading || isBootstrapLoading,
    isError: isWorkspaceError || isBootstrapError,
    error: error ?? bootstrapError ?? null,
    workspaceNotFound,
    getRouteWithWorkspace,
    setWorkspace,
    deleteWorkspace,
  };
};
