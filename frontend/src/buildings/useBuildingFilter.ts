import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axiosClient from "../api/axiosClient";

interface Building {
  maToaNha: number;
  tenToaNha: string;
}
interface Apartment {
  maCanHo: number;
  maToaNha: number;
  soCanHo?: string;
}

export function filterByBuilding<T extends { maCanHo: number | null }>(
  rows: T[],
  buildingId: string,
  apartments: Apartment[],
): T[] {
  if (!buildingId) return rows;
  const ids = new Set(
    apartments
      .filter((a) => String(a.maToaNha) === buildingId)
      .map((a) => a.maCanHo),
  );
  return rows.filter((r) => r.maCanHo !== null && ids.has(r.maCanHo));
}

export function useBuildingApartments() {
  const [apartments, setApartments] = useState<Apartment[]>([]);
  const [apartmentStatus, setApartmentStatus] = useState<
    "loading" | "ready" | "error"
  >("loading");
  useEffect(() => {
    let active = true;
    axiosClient
      .get("/residents/apartments")
      .then(({ data }) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : data?.data;
        if (!Array.isArray(list)) throw new Error("Invalid apartment list");
        setApartments(list);
        setApartmentStatus("ready");
      })
      .catch(() => {
        if (active) setApartmentStatus("error");
      });
    return () => {
      active = false;
    };
  }, []);
  return { apartments, apartmentStatus };
}

export function useBuildingFilter() {
  const [params, setParams] = useSearchParams();
  const buildingId = params.get("maToaNha") ?? "";
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );

  useEffect(() => {
    let active = true;
    axiosClient
      .get("/residents/buildings")
      .then(({ data }) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : data?.data;
        if (!Array.isArray(list)) throw new Error("Invalid building list");
        setBuildings(list);
        setStatus("ready");
      })
      .catch(() => {
        if (active) setStatus("error");
      });
    return () => {
      active = false;
    };
  }, []);

  function setBuildingId(id: string) {
    const next = new URLSearchParams(params);
    if (id) next.set("maToaNha", id);
    else next.delete("maToaNha");
    setParams(next);
  }

  const buildingName = (id: number) =>
    buildings.find((b) => b.maToaNha === id)?.tenToaNha ?? `Tòa #${id}`;

  return { buildingId, setBuildingId, buildings, status, buildingName };
}

export type BuildingFilter = ReturnType<typeof useBuildingFilter>;
