import { ofetch } from "ofetch"
import { useQuery } from "@tanstack/react-query"

const API = "https://bdapis.com/api/v1.2"

interface DistrictItem {
  district?: string
  name?: string
}

interface DistrictDetail {
  upazillas?: string[]
}

const sorted = (names: string[]) =>
  [...names].sort((a, b) => a.localeCompare(b))

async function getDistricts() {
  const response = await ofetch<DistrictItem[] | { data?: DistrictItem[] }>(
    `${API}/districts`
  )
  const items = Array.isArray(response) ? response : (response.data ?? [])
  return sorted(
    items.map((item) => item.district ?? item.name ?? "").filter(Boolean)
  )
}

async function getUpazillas(district: string) {
  const { data } = await ofetch<{ data?: DistrictDetail[] | DistrictDetail }>(
    `${API}/district/${encodeURIComponent(district.toLowerCase())}`
  )
  const detail = Array.isArray(data) ? data[0] : data
  return sorted(detail?.upazillas ?? [])
}

// The lists do not change while someone fills in a form
const OPTIONS = { staleTime: Infinity, retry: 1 } as const

/** Districts of Bangladesh, and the upazilas of the chosen one */
export function useBdAddress(district: string) {
  const districts = useQuery({
    queryKey: ["bd-districts"],
    queryFn: getDistricts,
    ...OPTIONS,
  })
  const upazillas = useQuery({
    queryKey: ["bd-upazillas", district],
    queryFn: () => getUpazillas(district),
    enabled: !!district,
    ...OPTIONS,
  })

  return {
    districts: districts.data ?? [],
    loadingDistricts: districts.isFetching,
    districtsFailed: districts.isError,
    retryDistricts: () => void districts.refetch(),

    upazillas: upazillas.data ?? [],
    loadingUpazillas: upazillas.isFetching,
    upazillasFailed: upazillas.isError,
    retryUpazillas: () => void upazillas.refetch(),
  }
}
