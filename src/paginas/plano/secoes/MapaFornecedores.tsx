import { useEffect, useMemo } from 'react'
import { CircleMarker, MapContainer, TileLayer, Tooltip, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import type { Fornecedor } from '../../../servicos/osm'
import { NOME_CATEGORIA_FORNECEDOR } from '../../../servicos/osm'

/**
 * Mapa dos fornecedores. Fica num arquivo próprio para o Leaflet (≈150 kB) só baixar quando o plano abre.
 * Marcadores em CircleMarker (vetor): dispensam as imagens de ícone do Leaflet, que quebram com bundlers.
 * A lista ao lado do mapa tem os mesmos fornecedores, então o mapa é complementar para leitores de tela.
 */

interface Props {
  centro: { lat: number; lon: number }
  fornecedores: Fornecedor[]
}

const MARINHO = '#0F1B3D'
const DOURADO = '#C9A227'

/** Enquadra o centro e os fornecedores sempre que a lista muda. */
function Enquadrar({ centro, fornecedores }: Props) {
  const mapa = useMap()
  useEffect(() => {
    if (!fornecedores.length) {
      mapa.setView([centro.lat, centro.lon], 14)
      return
    }
    const pontos: [number, number][] = [[centro.lat, centro.lon], ...fornecedores.map((f): [number, number] => [f.lat, f.lon])]
    mapa.fitBounds(pontos, { padding: [28, 28], maxZoom: 16 })
  }, [mapa, centro, fornecedores])
  return null
}

export default function MapaFornecedores({ centro, fornecedores }: Props) {
  // Em tela de toque, arrastar com um dedo rola a página em vez de prender o dedo no mapa; o zoom fica nos botões.
  const toque = useMemo(() => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches, [])

  return (
    <MapContainer
      center={[centro.lat, centro.lon]}
      zoom={14}
      scrollWheelZoom={false}
      dragging={!toque}
      className="mapa"
      attributionControl
    >
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">colaboradores do OpenStreetMap</a>'
        maxZoom={19}
      />
      <CircleMarker center={[centro.lat, centro.lon]} radius={10} pathOptions={{ color: MARINHO, weight: 3, fillColor: DOURADO, fillOpacity: 1 }}>
        <Tooltip>Local da festa</Tooltip>
      </CircleMarker>
      {fornecedores.map((f) => (
        <CircleMarker key={f.id} center={[f.lat, f.lon]} radius={7} pathOptions={{ color: '#ffffff', weight: 2, fillColor: MARINHO, fillOpacity: 0.95 }}>
          <Tooltip>
            {f.nome} · {NOME_CATEGORIA_FORNECEDOR[f.categoria]}
          </Tooltip>
        </CircleMarker>
      ))}
      <Enquadrar centro={centro} fornecedores={fornecedores} />
    </MapContainer>
  )
}
