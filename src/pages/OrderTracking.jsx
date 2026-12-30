import '@fontsource/russo-one/latin-400.css';
import { useState } from 'react';
import logo from '../assets/logo.png';
import fondoCamion from '../assets/123456.webp';

import {
  PackageCheck,
  Package,
  Truck,
  House,
  Store,
  ShoppingBag,
  Check,
  Search,
  SearchX,
  AlertTriangle,
  ExternalLink,
  Copy as CopyTrackingIcon,
  UserRound,
  MapPin,
  ArrowRight,
  LockKeyhole,
  MapPinned,
  Sparkles,
  XCircle,
  BadgeInfo,
  RefreshCw,
} from 'lucide-react';

// ==========================================
// CONFIGURACIÓN
// ==========================================


const FONT_BODY = "'DM Sans', 'Arial Narrow', sans-serif";

const API_BASE = (
  import.meta.env.VITE_API_URL || ''
).replace(/\/$/, '');

const TRANSPORT_URLS = {
  PDQ: 'https://www.pdq.cl/',
};

// ==========================================
// FORMATO COMPACTO DE DIRECCIONES
// ==========================================

function formatAddress(value) {
  const parts = String(value ?? '')
    .split(/[,;\r\n]+|\s+[-\u2013\u2014]\s+(?=\p{L})/u)
    .map((part) =>
      part.replace(/\s+/g, ' ').trim()
    )
    .filter(Boolean);

  const key = (text) =>
    text
      .normalize('NFD')
      .replace(/\p{M}/gu, '')
      .toLocaleLowerCase('es-CL');

  const seen = new Map();

  for (const part of parts) {
    const id = key(part);
    const previous = seen.get(id);

    if (
      !previous ||
      (
        /[áéíóúüñ]/i.test(part) &&
        !/[áéíóúüñ]/i.test(previous)
      )
    ) {
      seen.set(id, part);
    }
  }

  // OCULTAR EL PAÍS SI ES CHILE

  if (
    seen.size > 1 &&
    key(parts.at(-1)) === 'chile'
  ) {
    seen.delete('chile');
  }

  // CONSERVAR NUMERACIÓN Y DATOS DE ENTREGA

  return [...seen.values()]
    .map((part) => {
      if (
        part !== part.toUpperCase() ||
        part.length <= 3 ||
        /\d/.test(part)
      ) {
        return part;
      }

      return part
        .toLocaleLowerCase('es-CL')
        .replace(
          /(^|[\s/-])(\p{L})/gu,
          (_, separator, letter) =>
            separator + letter.toUpperCase()
        )
        .replace(
          / (De|Del) /g,
          (word) => word.toLowerCase()
        );
    })
    .join(', ');
}

// ==========================================
// UTILIDADES
// ==========================================

function safeTransportUrl(value) {
  if (!value) return null;

  try {
    const url = new URL(String(value));

    return ['https:', 'http:'].includes(url.protocol)
      ? url.href
      : null;
  } catch {
    return null;
  }
}

function formatCheckedAt(value) {
  if (!value) return null;

  const date = new Date(value);

  if (!Number.isFinite(date.getTime())) return null;

  return date.toLocaleString('es-CL', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'America/Santiago',
  });
}

// ==========================================
// ETAPAS
// ==========================================

const NORMAL_STEPS = [
  { title: 'Recibido', icon: PackageCheck },
  { title: 'Preparación', icon: Package },
  { title: 'En camino', icon: Truck },
  { title: 'Entregado', icon: House },
];

const EXTERNAL_STEPS = [
  { title: 'Recibido', icon: PackageCheck },
  { title: 'Preparación', icon: Package },
  { title: 'Con transporte', icon: Truck },
];

const PICKUP_STEPS = [
  { title: 'Recibido', icon: PackageCheck },
  { title: 'Preparación', icon: Package },
  { title: 'Listo para retiro', icon: Store },
  { title: 'Retirado', icon: ShoppingBag },
];

const ETAPA_COLORES = [
  {
    icono: '#F4C65A',
    brillo: 'rgba(244,198,90,0.27)',
  },
  {
    icono: '#EAA15B',
    brillo: 'rgba(234,161,91,0.27)',
  },
  {
    icono: '#FFD34E',
    brillo: 'rgba(255,211,78,0.28)',
  },
  {
    icono: '#F6DCA1',
    brillo: 'rgba(246,220,161,0.27)',
  },
];

// ==========================================
// ESTADOS DE DESPACHO
// ==========================================

const STATUS_VIEW = {
  DESPACHO_REGISTRADO: {
    label: 'Despacho registrado',
    title: '¡Tu compra está cada vez más cerca!',
    detail:
      'Tu despacho ha sido registrado. Gracias por confiar en Neumáticos y Llantas del Pacífico.',
    step: 3,
  },

  CREADO: {
    label: 'Recibido',
    title: '¡Recibimos tu pedido!',
    detail:
      'Tu compra ya está registrada en nuestro sistema.',
    step: 1,
  },

  PREPARACION: {
    label: 'En preparación',
    title: '¡Estamos preparando tu pedido!',
    detail:
      'Nuestro equipo está trabajando para dejarlo listo para su despacho.',
    step: 2,
  },

  DESPACHADO: {
    label: 'En camino',
    title: '¡Tu pedido ya está en manos del transporte!',
    detail:
      'El pedido fue entregado al transportista para llevarlo a destino.',
    step: 3,
  },

  RENDIDO: {
    label: 'Entregado',
    title: '¡Tu pedido llegó a destino!',
    detail:
      'La entrega se ha completado. ¡Gracias por confiar en nosotros!',
    step: 4,
  },

  CERRADO: {
    label: 'Cancelado',
    title: 'Tu pedido fue cancelado',
    detail:
      'Si necesitas información o ayuda, comunícate con nuestro equipo.',
    step: 0,
  },
};

// ==========================================
// ESTADOS DE RETIRO
// ==========================================

const PICKUP_STATUS = {
  DESPACHO_REGISTRADO:
    STATUS_VIEW.DESPACHO_REGISTRADO,

  CREADO: {
    label: 'Recibido',
    title: '¡Recibimos tu pedido!',
    detail:
      'Tu compra está registrada para retiro por cliente.',
    step: 1,
  },

  PREPARACION: {
    label: 'En preparación',
    title: '¡Estamos preparando tu pedido!',
    detail:
      'Nuestro equipo está preparando tu compra para su retiro.',
    step: 2,
  },

  DESPACHADO: {
    label: 'En etapa de retiro',
    title: '¡Tu pedido avanzó a la etapa de retiro!',
    detail:
      'Confirma con el punto de retiro su disponibilidad antes de acudir.',
    step: 3,
  },

  RENDIDO: {
    label: 'Retirado',
    title: '¡Retiro registrado!',
    detail:
      'El retiro figura como finalizado en nuestro sistema. ¡Gracias por confiar en nosotros!',
    step: 4,
  },

  CERRADO: STATUS_VIEW.CERRADO,
};

// ==========================================
// MENSAJES DE ERROR
// ==========================================

function FeedbackState({
  choices = [],
  onChoose,
  type,
  onRetry,
}) {

  const labels = {
    referencia: 'Referencia de compra',
    orden_venta: 'Orden de venta',
    factura_reserva: 'Factura de reserva',
    factura: 'Factura o boleta',
    guia: 'Guía de despacho',
    devolucion: 'Devolución',
    nota_credito: 'Nota de crédito',
    folio: 'Folio tributario',
  };

  const messages = {

    not_found: {

      title: 'No encontramos tu pedido',

      description:
        'Intenta con otro número asociado a tu compra.',

      tips: [
        'Verifica que el número ingresado sea correcto.',
        'Prueba con tu factura, referencia u orden de venta.',
      ],

      action: 'Buscar con otro número',

      icon: SearchX,

    },

    validation: {

      title: 'Revisa el número ingresado',

      description:
        'Necesitamos un número de referencia o documento válido.',

      tips: [
        'Busca el número indicado en tu documento de compra.',
      ],

      action: 'Ingresar número',

      icon: Search,

    },

    ambiguous: {

      title: 'Identifica tu compra',

      description:

        choices.length

          ? 'Encontramos más de un documento con ese número. Selecciona el que corresponde a tu compra.'

          : 'Intenta consultar con otro documento asociado a tu compra.',

      tips: [],

      action: 'Buscar con otro número',

      icon: Search,

    },

    busy: {

      title: 'Intenta nuevamente en unos instantes',

      description:
        'Hay consultas en proceso. No necesitas cambiar tu número de compra.',

      tips: [
        'Espera unos segundos antes de volver a consultar.',
      ],

      action: 'Reintentar consulta',

      icon: RefreshCw,

    },

    server: {

      title: 'No pudimos realizar la consulta',

      description:
        'El servicio de seguimiento no está disponible en este momento.',

      tips: [
        'Espera unos instantes y vuelve a intentar.',
        'No necesitas cambiar tu referencia.',
      ],

      action: 'Reintentar consulta',

      icon: AlertTriangle,

    },

  };

  const info = messages[type] || messages.server;

  const Icon = info.icon;

  return (

    <div
      role="status"
      className="
        flex h-full
        min-h-[320px]
        items-center justify-center
        p-4 sm:p-5
      "
    >

      <div
        className="
          w-full max-w-[500px]
          rounded-[22px]
          border border-[#CFA044]/25
          bg-[#110E09]/90
          p-5 sm:p-6
          text-center
        "
      >

        <div
          className="
            mx-auto grid
            h-14 w-14
            place-items-center
            rounded-2xl
            border border-[#CFA044]/30
            bg-[#2B2110]
          "
        >

          <Icon
            size={28}
            className="text-[#FFD15A]"
          />

        </div>

        <h3 className="mt-4 text-xl font-black text-white">

          {info.title}

        </h3>

        <p
          className="
            mt-2 text-sm
            leading-relaxed
            text-white/65
          "
        >

          {info.description}

        </p>

        {info.tips.length > 0 && (

          <div
            className="
              mt-4 rounded-xl
              border border-[#CFA044]/15
              bg-[#241B10]
              p-3
              text-left
            "
          >

            <p
              className="
                mb-2
                text-xs font-bold
                text-[#E5C46C]
              "
            >

              ¿Qué puedes hacer?

            </p>

            <ul className="space-y-2">

              {info.tips.map(tip => (

                <li
                  key={tip}
                  className="
                    flex items-start
                    gap-2
                    text-xs
                    leading-relaxed
                    text-white/75
                  "
                >

                  <Check
                    size={14}
                    className="
                      mt-0.5
                      shrink-0
                      text-[#FFD15A]
                    "
                  />

                  {tip}

                </li>

              ))}

            </ul>

          </div>

        )}

        {type === 'ambiguous' && choices.length > 0 && (

          <div className="mt-4 grid gap-2 text-left">

            {choices.map(c => (

              <button
                type="button"
                key={c.type + ':' + c.number}
                onClick={() => onChoose(c)}
                className="
                  flex items-center justify-between
                  gap-2 rounded-xl
                  border border-[#CFA044]/30
                  bg-[#241A0B]
                  px-3 py-3
                  text-sm font-bold
                  text-[#FFD15A]
                  hover:bg-[#38290D]
                "
              >

                <span>

                  {labels[c.type] || 'Documento'}

                  {' · '}

                  {c.number}

                </span>

                <ArrowRight size={16} />

              </button>

            ))}

          </div>

        )}

        <button
          type="button"
          onClick={onRetry}
          className="
            mt-4 flex w-full
            min-h-11
            items-center justify-center
            gap-2 rounded-xl
            bg-[#FFDA00]
            px-4 py-3
            text-sm font-extrabold
            text-black
            transition
            hover:bg-[#FFE85C]
          "
        >

          {['server', 'busy'].includes(type) ? (

            <RefreshCw size={16} />

          ) : (

            <Search size={16} />

          )}

          {info.action}

        </button>

        <div
          className="
            mt-4
            border-t border-white/10
            pt-3
            text-left
          "
        >

          <div className="flex items-start gap-2">

            <BadgeInfo
              size={16}
              className="
                mt-0.5 shrink-0
                text-[#FFD15A]
              "
            />

            <div>

              <p className="text-xs font-bold text-[#E5C46C]">

                ¿Necesitas más ayuda?

              </p>

              <p
                className="
                  mt-1 text-[12px]
                  leading-relaxed
                  text-white/60
                "
              >

                Comunícate con el vendedor o sucursal que atendió tu compra, indicando tu número de pedido.

              </p>

            </div>

          </div>

        </div>

      </div>

    </div>

  );

}

// ==========================================
// DIRECCIÓN DE DESTINO
// ==========================================

function AddressInfo({
  city,
  address,
  hasAddress,
  pickup,
}) {
  if (!city && !address && !hasAddress) return null;

  return (
    <div>

      <div className="mb-2 flex items-center gap-2">

        <MapPin
          size={16}
          className="shrink-0 text-[#FFD15A]"
        />

        <p className="text-[12px] font-medium text-white/60">
          {pickup
            ? 'Dirección del punto de retiro'
            : 'Dirección de destino'}
        </p>

      </div>

      {address ? (
        <p className="break-words text-[14px] font-bold leading-relaxed text-white">
          {formatAddress(address)}
        </p>
      ) : (
        <>
          {city && (
            <p className="text-[14px] font-bold text-white">
              {formatAddress(city)}
            </p>
          )}

          {hasAddress && (
            <div className="mt-2 flex items-start gap-2">

              <LockKeyhole
                size={14}
                className="mt-0.5 shrink-0 text-[#FFD15A]"
              />

              <p className="text-[12px] leading-relaxed text-white/60">
                La dirección completa está protegida para el comprador.
              </p>

            </div>
          )}
        </>
      )}

    </div>
  );
}

// ==========================================
// MODALIDAD DE ENTREGA
// ==========================================

function DeliveryInfoCard({
  pickup,
  deliveryMode,
  city,
  address,
  hasAddress,
  children,
}) {
  const modeLabel = pickup
    ? 'Retiro por cliente'
    : /despacho/i.test(deliveryMode)
    ? 'Despacho a domicilio'
    : deliveryMode || 'Entrega de pedido';

  return (
    <div className="overflow-hidden rounded-xl border border-[#CFA044]/25 bg-[#18140F]/92">

      <div className="px-4 py-3">

        <div className="mb-2 flex items-center gap-2">

          {pickup ? (
            <Store size={17} className="text-[#FFD15A]" />
          ) : (
            <Truck size={17} className="text-[#FFD15A]" />
          )}

          <p className="text-[12px] font-medium text-white/60">
            Modalidad de entrega
          </p>

        </div>

        <p className="text-[14px] font-bold text-[#FFD15A]">
          {modeLabel}
        </p>

      </div>

      {(city || address || hasAddress) && (
        <div className="border-t border-white/10 px-4 py-3">

          <AddressInfo
            city={city}
            address={address}
            hasAddress={hasAddress}
            pickup={pickup}
          />

        </div>
      )}

      {children && (
        <div className="px-4 pb-3">
          {children}
        </div>
      )}

    </div>
  );
}

// ==========================================
// VERIFICACIÓN DE DIRECCIÓN
// ==========================================

function VerifyAddressForm({
  available,
  onVerify,
  value,
  onChange,
  verifying,
  error,
}) {
  if (!available) return null;

  return (
    <form
      onSubmit={onVerify}
      className="mt-3 border-t border-white/10 pt-3"
    >

      <label
        htmlFor="codigo-verificacion"
        className="text-[11px] font-semibold text-white/80"
      >
        Código privado para ver la dirección completa
      </label>

      <div className="mt-2 flex flex-col gap-2 sm:flex-row">

        <input
          id="codigo-verificacion"
          type="password"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete="off"
          minLength={16}
          maxLength={128}
          required
          placeholder="Código de verificación"
          className="min-h-10 min-w-0 flex-1 rounded-lg border border-[#CFA044]/35 bg-[#0C0A07]/80 px-3 text-xs text-white outline-none focus:border-[#CFA044]"
        />

        <button
          type="submit"
          disabled={verifying}
          className="min-h-10 rounded-lg bg-[#FFD21A] px-4 text-xs font-extrabold text-black hover:bg-[#FFE477] disabled:opacity-60"
        >
          {verifying ? 'Verificando...' : 'Ver dirección'}
        </button>

      </div>

      {error && (
        <p
          role="alert"
          className="mt-2 text-[11px] text-red-300"
        >
          {error}
        </p>
      )}

    </form>
  );
}

// ==========================================
// LÍNEA DE SEGUIMIENTO CON PULSO DORADO
// ==========================================

function Timeline({ steps, currentStep }) {
  const count = steps.length;

  const progressWidth = `${
    Math.max(0, (currentStep - 1) / (count - 1)) * 100
  }%`;

  return (
    <div className="relative">

      <style>{`
        @keyframes ldpPulsoEtapa {
          0% {
            transform: scale(1);
            opacity: .9;
          }

          80%, 100% {
            transform: scale(1.42);
            opacity: 0;
          }
        }

        .ldp-etapa-activa::before {
          content: "";
          position: absolute;
          inset: 1px;
          border-radius: 50%;
          border: 1.5px solid #FFD34E;
          box-shadow: 0 0 7px #FFD21A66;
          pointer-events: none;
          animation: ldpPulsoEtapa 2s ease-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .ldp-etapa-activa::before {
            animation: none;
            opacity: .55;
          }
        }
      `}</style>

      <div
        className="absolute top-[23px] h-[3px] rounded-full bg-[#51402A]/85"
        style={{
          left: `${50 / count}%`,
          right: `${50 / count}%`,
        }}
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#B87934] via-[#E8B24E] to-[#FFDC78] transition-all duration-500"
          style={{ width: progressWidth }}
        />
      </div>

      <div
        className={`relative z-10 grid gap-1 ${
          count === 3 ? 'grid-cols-3' : 'grid-cols-4'
        }`}
      >

        {steps.map((step, index) => {
          const number = index + 1;
          const done = number < currentStep;
          const active = number === currentStep;
          const Icon = step.icon;

          const color =
            ETAPA_COLORES[index % ETAPA_COLORES.length];

          return (
            <div
              key={step.title}
              className="flex min-w-0 flex-col items-center text-center"
            >

              <div
                aria-current={active ? 'step' : undefined}
                className={`relative flex h-12 w-12 items-center justify-center ${
                  active ? 'ldp-etapa-activa' : ''
                }`}
              >

                <div
                  className={`relative flex h-11 w-11 items-center justify-center rounded-full border-2 transition-all duration-300 ${
                    done
                      ? 'bg-[#24190F]/95'
                      : active
                      ? 'bg-gradient-to-br from-[#FFEAA0] via-[#FFD453] to-[#E9A83A]'
                      : 'bg-[#1A160F]/95'
                  }`}
                  style={{
                    borderColor: done
                      ? color.icono
                      : active
                      ? '#FFE49C'
                      : 'rgba(163,127,66,0.45)',

                    boxShadow: active
                      ? '0 0 20px rgba(255,210,26,.50), inset 0 1px 1px rgba(255,255,255,.55)'
                      : done
                      ? `0 0 10px ${color.brillo}`
                      : 'none',
                  }}
                >

                  <Icon
                    size={21}
                    strokeWidth={2.2}
                    style={{
                      color: active
                        ? '#241805'
                        : done
                        ? color.icono
                        : '#9F8962',
                    }}
                  />

                  {done && (
                    <span
                      className="absolute -bottom-1 -right-1 flex h-[17px] w-[17px] items-center justify-center rounded-full border border-[#120F0A] text-[#1C1208]"
                      style={{
                        backgroundColor: color.icono,
                      }}
                    >
                      <Check size={11} strokeWidth={3} />
                    </span>
                  )}

                </div>

              </div>

              <p
                className="mt-2 text-[11px] font-bold leading-tight"
                style={{
                  color: active || done
                    ? color.icono
                    : 'rgba(255,240,215,0.43)',
                }}
              >
                {step.title}
              </p>

            </div>
          );
        })}

      </div>

    </div>
  );
}

// ==========================================
// COMPONENTE PRINCIPAL
// ==========================================

export default function OrderTracking() {
  const [choices, setChoices] = useState([]);
  const [searchNumber, setSearchNumber] = useState('');
  const [lastLookup, setLastLookup] = useState(null);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [errorType, setErrorType] = useState('');
  const [loading, setLoading] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verificationError, setVerificationError] = useState('');
  const [copied, setCopied] = useState(false);

  // ========================================
  // BUSCAR PEDIDO
  // ========================================

  async function handleSearch(event, choice = null) {
    const selectedType = choice?.type || 'auto';

    setChoices([]);

    event?.preventDefault();

    const number = (choice?.number || searchNumber).trim();

    setOrder(null);
    setError('');
    setErrorType('');
    setVerificationCode('');
    setVerificationError('');
    setCopied(false);

    if (!number) {
      setError(
        'Ingresa tu número de referencia o documento.'
      );

      setErrorType('validation');
      return;
    }

    setLastLookup({ number, type: selectedType });
    setLoading(true);

    try {
      const params = new URLSearchParams({
        orderNumber: number,
        type: selectedType,
      });

      const response = await fetch(
        `${API_BASE}/track-order?${params}`,
        {
          headers: { Accept: 'application/json' },
          cache: 'no-store',
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success || !data.order) {

        if (response.status === 409) {

          const allowed = [
            'referencia',
            'orden_venta',
            'factura_reserva',
            'factura',
            'guia',
            'devolucion',
            'nota_credito',
            'folio',
          ];

          const available = Array.isArray(data.choices)

            ? data.choices.filter(c =>

                allowed.includes(c?.type) &&

                typeof c.number === 'string'

              )

            : [];

          setChoices(available);

          setError('Necesitamos identificar tu compra.');

          setErrorType('ambiguous');

          return;

        }

        if (
          response.status === 400 ||
          response.status === 422
        ) {

          setError('Revisa el número ingresado.');

          setErrorType('validation');

          return;

        }

        if (response.status === 429) {

          setError('Espera unos segundos y vuelve a intentar.');

          setErrorType('busy');

          return;

        }

        const backendError = String(
          data.error || ''
        );

        if (

          response.status === 404 ||

          (
            response.ok &&
            data.success !== true &&
            /(?:no encontramos|no se encontr[oó]|pedido no encontrado|sin resultados)/i.test(
              backendError
            )
          )

        ) {

          setError(
            'No encontramos un pedido con ese número.'
          );

          setErrorType('not_found');

          return;

        }

        setError(
          'No pudimos consultar tu pedido en este momento.'
        );

        setErrorType('server');

        return;

      }
      setOrder(data.order);

    } catch {
      setError(
        'No fue posible conectar con el servidor de seguimiento.'
      );

      setErrorType('server');

    } finally {
      setLoading(false);
    }
  }

  // ========================================
  // VERIFICAR DIRECCIÓN
  // ========================================

  async function handleVerify(event) {
    event.preventDefault();

    if (!order || !verificationCode.trim()) return;

    setVerificationError('');
    setVerifying(true);

    try {
      const response = await fetch(
        `${API_BASE}/track-order/verify`,
        {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },

          cache: 'no-store',

          body: JSON.stringify({
            orderNumber:
              order.searchedDocument?.number ||
              order.orderNumber,

            type:
              order.searchedDocument?.type || 'auto',

            verificationCode:
              verificationCode.trim(),
          }),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (
        !response.ok ||
        !data.success ||
        !data.order?.verified
      ) {
        setVerificationError(
          data.error || 'No pudimos verificar el código.'
        );

        return;
      }

      setOrder(data.order);
      setVerificationCode('');

    } catch {
      setVerificationError(
        'No fue posible verificar tu compra.'
      );

    } finally {
      setVerifying(false);
    }
  }

  // ========================================
  // COPIAR CÓDIGO
  // ========================================

  async function handleCopyTracking(value) {
    const code = String(value || '').trim();

    if (!code) return;

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);

      } else {
        const input = document.createElement('textarea');

        input.value = code;
        input.style.position = 'fixed';
        input.style.opacity = '0';

        document.body.appendChild(input);

        input.select();

        const success = document.execCommand('copy');

        document.body.removeChild(input);

        if (!success) {
          throw new Error('No se pudo copiar');
        }
      }

      setCopied(code);

    } catch {
      setCopied(false);
    }
  }

  function handleRetry() {

    if (
      ['server', 'busy'].includes(errorType) &&
      lastLookup?.number
    ) {

      void handleSearch(null, lastLookup);

      return;

    }

    setChoices([]);
    setError('');
    setErrorType('');
    setOrder(null);

    const input = document.getElementById(
      'numero-seguimiento'
    );

    input?.focus();
    input?.select();

  }

  // ========================================
  // DATOS DEL PEDIDO
  // ========================================

  const state = String(order?.status || '')
    .trim()
    .toUpperCase();

  const cancelled =
    state === 'CERRADO' ||
    Boolean(order?.isCancelled);

  const shippedAt = ["DESPACHADO","DESPACHO_REGISTRADO"].includes(state) &&
    typeof order?.shippedAt === 'string' &&
    /(?:Z|[+-]\d{2}:\d{2})$/i.test(order.shippedAt)
      ? formatCheckedAt(order.shippedAt)
      : null;

  const customerName = String(
    order?.customerName || ''
  ).trim();

  const verified = order?.verified === true;

  const destinationAddress = verified
    ? String(order?.destinationAddress || '').trim()
    : '';

  const pickupAddress = verified
    ? String(order?.pickupAddress || '').trim()
    : '';

  const visibleAddress =
    pickupAddress || destinationAddress;

  const destinationCity = String(
    order?.destinationCity || ''
  ).trim();

  const deliveryMode = String(
    order?.deliveryMode || ''
  ).trim();

  const hasDestinationAddress = Boolean(
    order?.hasDestinationAddress
  );

  const pickup =
    /retiro por cliente/i.test(deliveryMode);

  // DIRECCIÓN LIMPIA Y COMPACTA

  const localAddress = pickup
    ? ''
    : (!verified && (hasDestinationAddress || order?.verificationAvailable) ? '' : direccionLDP(order?.localShipTo));

  const customerRegisteredAddress =

    pickup ||

    (
      !verified &&
      (
        hasDestinationAddress ||
        order?.verificationAvailable
      )
    )

      ? ''

      : formatAddress(
          order?.customerRegisteredAddress
        );

  const usingCustomerMasterAddress =

    !pickup &&

    !destinationAddress &&

    Boolean(customerRegisteredAddress);

  const customerCardAddress = pickup

    ? formatAddress(pickupAddress)

    : formatAddress(

        destinationAddress ||

        customerRegisteredAddress ||

        localAddress

      );


  const customerCardProtected =

    !verified &&

    Boolean(
      hasDestinationAddress ||
      order?.verificationAvailable
    );

  const carrier = String(
    order?.carrier || ''
  ).trim();

  const empresa = carrier.replace(
    /^transporte\s+/i,
    ""
  ).trim();

  const lista = Array.isArray(order?.trackingNumbers)
    ? order.trackingNumbers
    : [order?.trackingNumbers];

  const trackingNumbers = [
    ...new Set(
      [...lista, order?.trackingNumber]
        .filter(v =>
          typeof v === "string" ||
          typeof v === "number"
        )
        .map(v => String(v).trim())
        .filter(v =>
          v &&
          v.toUpperCase() !== empresa.toUpperCase() &&
          !/^(pdq|pendiente|n\/?a|s\/n|sin (n[u\u00fa]mero|gu[i\u00ed]a|c[o\u00f3]digo)|-+)$/i.test(v)
        )
    )
  ];

  const trackingNumber = trackingNumbers[0] || "";

  const fichaPDQ =
    !cancelled &&
    !pickup &&
    order?.pdq;

  const esPDQ =
    /^PDQ$/i.test(empresa) ||
    (!empresa && !!fichaPDQ);

  const guias = trackingNumbers.filter(n =>
    !/^0+$/.test(n) &&
    (!esPDQ || /^\d{12}$/.test(n))
  );

  const enlace = esPDQ
    ? "https://www.pdq.cl/tracking"
    : safeTransportUrl(order?.trackingUrl) ||
      safeTransportUrl(order?.carrierUrl) ||
      safeTransportUrl(
        TRANSPORT_URLS[empresa.toUpperCase()]
      );

  const showTransport =
    !fichaPDQ &&
    !cancelled &&
    !pickup &&
    Boolean(carrier || trackingNumber);

  const mostrarGuia =
    !cancelled &&
    !pickup &&
    !/\b(retiro|pickup)\b/i.test(
      [deliveryMode, order?.shippingMethod].join(" ")
    ) &&
    guias.length > 0;

  const showDeliveryInfo = Boolean(
    destinationCity ||
    hasDestinationAddress ||
    visibleAddress ||
    (
      deliveryMode &&
      !mostrarGuia &&
      !/^(transporte\s+)?pdq$/i.test(deliveryMode)
    )
  );

  const showAddressVerification =
    !verified &&
    hasDestinationAddress &&
    order?.verificationAvailable;

  const isExternalTransport =
    !cancelled &&
    !pickup &&
    (
      Boolean(
        carrier &&
        !/\binterno\b/i.test(carrier)
      ) ||
      Boolean(
        trackingNumber &&
        !/\binterno\b/i.test(carrier)
      )
    );

  const deliveredToCarrier =
    isExternalTransport &&
    ['DESPACHADO', 'RENDIDO'].includes(state);

  const metodoLDP = String(
    order?.shippingMethod || ""
  ).trim();

  const codigoLDP = String(
    order?.shippingTrackingCode ?? ""
  ).trim();

  const registroLDP =
    !pickup &&
    !cancelled &&
    !showTransport &&
    state === "DESPACHADO" &&
    Boolean(shippedAt) &&
    !metodoLDP &&
    !codigoLDP;

  const displayedSteps = fichaPDQ
    ? [
        ...NORMAL_STEPS.slice(0,2),
        {
          title:fichaPDQ.estado==="Entregado"
            ? "Entregado"
            : "PDQ",
          icon:Truck
        }
      ]
    : (
    registroLDP ||
    state === "DESPACHO_REGISTRADO"
      ? (
          pickup
            ? PICKUP_STEPS
            : NORMAL_STEPS.slice(0, 3)
        ).map((step, i) =>
          i === 2
            ? {
                ...step,
                title: 'Despacho registrado',
              }
            : step
        )
      : (
          pickup
            ? PICKUP_STEPS
            : isExternalTransport
            ? (
                order?.statusSource === 'AWMS'
                  ? EXTERNAL_STEPS.map((step, index) =>
                      index === 2
                        ? {
                            ...step,
                            title: 'Despachado',
                          }
                        : step
                    )
                  : EXTERNAL_STEPS
              )
            : NORMAL_STEPS
        )
  );

  const baseStatus = pickup
    ? PICKUP_STATUS[state]
    : STATUS_VIEW[state];

  const effectiveStatus = fichaPDQ
    ? {
        label:fichaPDQ.estado,
        step:3
      }
    : registroLDP
      ? STATUS_VIEW.DESPACHO_REGISTRADO
      : deliveredToCarrier
    ? {
        label: order?.statusSource === 'AWMS'
          ? 'Despachado'
          : 'Entregado al transporte',

        title: order?.statusSource === 'AWMS'
          ? '¡Tu pedido fue despachado!'
          : '¡Tu pedido fue entregado al transporte!',

        step: 3,
      }
    : order?.deliveryPlanning &&
      state === 'CREADO'
    ? {
        ...STATUS_VIEW.CREADO,

        label: 'En planificación',

        title: '¡Recibimos tu pedido!',

        detail:
          'Tu compra se encuentra en planificación de despacho.',
      }
    : baseStatus;

  const updateMessage = (() => {

    // DESPACHO REGISTRADO

    if (
      registroLDP ||
      state === 'DESPACHO_REGISTRADO'
    ) {
      return {
        title: '¡Tu despacho está registrado!',
        detail:
          'El despacho fue registrado en nuestro sistema. La salida del pedido aún está pendiente de confirmación.',
      };
    }

    // RETIRO POR CLIENTE

    if (pickup && baseStatus) {
      return baseStatus;
    }

    // PEDIDO RECIBIDO O EN PLANIFICACION

    if (state === 'CREADO') {

      return order?.deliveryPlanning

        ? {
            title: '¡Recibimos tu pedido!',
            detail:
              'Tu compra se encuentra en planificación de despacho.',
          }

        : STATUS_VIEW.CREADO;
    }

    // PEDIDO EN PREPARACION

    if (state === 'PREPARACION') {

      return STATUS_VIEW.PREPARACION;

    }

    // TRANSPORTE EXTERNO

    if (deliveredToCarrier) {

      const title =
        state === 'RENDIDO'

          ? 'La rendición de tu pedido fue registrada'

          : '¡Tu pedido fue despachado!';

      // TRANSPORTE PDQ

      if (esPDQ) {

        return {

          title,

          detail: mostrarGuia

            ? 'Puedes seguir el avance de tu envío en PDQ utilizando tu número de ODT.'

            : 'Tu envío está asociado a PDQ. El número de ODT aún no está disponible para mostrar.',

        };

      }

      // OTROS TRANSPORTES

      return {

        title,

        detail: mostrarGuia

          ? (
              enlace

                ? 'Consulta el avance de tu envío con el número de seguimiento y el botón Rastrear.'

                : 'Consulta el avance de tu envío con el número de seguimiento indicado.'
            )

          : 'Consulta las novedades de tu envío con nuestro equipo de atención al cliente.',

      };

    }

    // DESPACHO PROPIO

    if (state === 'DESPACHADO') {

      return {

        title: '¡Tu pedido fue despachado!',

        detail:
          'El despacho de tu pedido está registrado en nuestro sistema.',

      };

    }

    // PEDIDO RENDIDO

    if (state === 'RENDIDO') {

      return {

        title:
          'La rendición de tu pedido fue registrada',

        detail:
          'Gracias por confiar en Neumáticos y Llantas del Pacífico.',

      };

    }

    // ESTADO PENDIENTE DE CONFIRMACION

    return {

      title:
        'Tu pedido está en seguimiento',

      detail:

        order?.statusMessage ||

        'El estado logístico de tu pedido está pendiente de confirmación.',

    };

  })();

  const currentStep = cancelled
    ? 0
    : deliveredToCarrier
    ? 3
    : Math.min(
        displayedSteps.length,
        effectiveStatus?.step ||
        Number(order?.timeline) ||
        0
      );

  // ========================================
  // INTERFAZ PRINCIPAL
  // ========================================

  return (
    <div
      className="ldp-stable-page relative isolate flex min-h-[100dvh] items-center justify-center overflow-x-hidden bg-[#050505] px-3 py-4 sm:px-5"
      style={{ fontFamily: FONT_BODY }}
    >

      <link
        rel="preconnect"
        href="https://fonts.googleapis.com"
      />

      <link
        rel="preconnect"
        href="https://fonts.gstatic.com"
        crossOrigin="anonymous"
      />

      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Outfit:wght@400;500;600;700;800;900&display=swap"
      />

      <style>{`
        /* LDP_LAYOUT_ESTABLE_01 */

        @media (min-width: 1024px) {

          .ldp-stable-page {
            position: fixed;
            inset: 0;
            width: 100%;
            height: 100dvh;
            min-height: 0;
            overflow: hidden;
            box-sizing: border-box;
          }

          .ldp-stable-page .ldp-stable-shell {
            display: flex;
            flex-direction: column;
            height: min(760px, 100%);
            min-height: 0;
          }

          .ldp-stable-shell .ldp-stable-header,
          .ldp-stable-shell .ldp-stable-footer {
            flex: 0 0 auto;
          }

          .ldp-stable-shell .ldp-stable-main {
            display: flex;
            flex-direction: column;
            flex: 1 1 0%;
            min-height: 0;
          }

          .ldp-stable-main .ldp-stable-grid {
            flex: 1 1 0%;
            min-height: 0;
            grid-template-rows: minmax(0, 1fr);
          }

          .ldp-stable-grid .ldp-stable-search,
          .ldp-stable-grid .ldp-stable-results {
            min-width: 0;
            min-height: 0;
            overflow-x: hidden;
            overflow-y: auto;
            overscroll-behavior-y: contain;
            scrollbar-width: thin;
            scrollbar-color: #957031 transparent;
            scrollbar-gutter: stable;
          }

          .ldp-stable-results .ldp-stable-order {
            height: auto;
            min-height: 100%;
          }

          .ldp-stable-order > * {
            flex-shrink: 0;
          }

          .ldp-stable-order .ldp-stable-timeline {
            flex: 1 0 auto;
            padding-top: 12px;
            padding-bottom: 12px;
          }

          .ldp-stable-timeline > div:first-child {
            margin-bottom: 14px;
          }

          .ldp-stable-timeline .ldp-stable-update {
            margin-top: 12px;
            padding: 12px;
          }

          .ldp-stable-order .ldp-carrusel {
            min-height: 148px;
          }

          .ldp-stable-grid .ldp-stable-results:focus-visible {
            outline: 2px solid #FFD21A;
            outline-offset: -2px;
          }
        }
      `}</style>

      {/* FONDO */}

      <img
        src={fondoCamion}
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full scale-[1.02] object-cover object-[72%_center] sm:object-[65%_center] lg:object-[60%_center]"
        style={{
          filter:
            'brightness(0.87) contrast(1.08) saturate(1.08)',
        }}
      />

      <div className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-r from-black/50 via-black/20 to-black/5" />

      {/* CONTENEDOR PRINCIPAL */}

      <div
        className="ldp-stable-shell relative z-10 mx-auto w-full max-w-[1080px] overflow-hidden rounded-[26px] border border-[#BC903E]/35 shadow-[0_25px_85px_rgba(0,0,0,0.68),inset_0_1px_0_rgba(255,214,120,0.06)] backdrop-blur-[10px]"
        style={{
          background:
            'linear-gradient(145deg, rgba(9,8,7,.88), rgba(17,13,8,.83) 54%, rgba(9,8,7,.87))',
        }}
      >

        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[2px] bg-gradient-to-r from-transparent via-[#F2BD55] to-transparent" />

        {/* EFECTOS DE ILUMINACIÓN */}

        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">

          <div className="absolute inset-0 bg-[radial-gradient(circle_at_86%_16%,rgba(242,189,85,0.10),transparent_22%),radial-gradient(circle_at_18%_100%,rgba(212,146,36,0.09),transparent_24%),linear-gradient(115deg,rgba(255,196,79,0.05)_0%,transparent_26%,transparent_72%,rgba(255,196,79,0.07)_100%)]" />

          <div className="absolute -left-24 bottom-4 h-24 w-[58%] rounded-full bg-[#F2B53C]/10 blur-3xl" />

          <div className="absolute right-[-72px] top-[-46px] h-44 w-44 rounded-full bg-[#D59B2C]/12 blur-3xl" />

          <div className="absolute bottom-10 left-[8%] h-[2px] w-[34%] bg-gradient-to-r from-transparent via-[#F0B84E]/40 to-transparent blur-[2px]" />

          <div className="absolute bottom-20 left-[16%] h-[1px] w-[28%] bg-gradient-to-r from-transparent via-[#FFD77A]/30 to-transparent blur-[1px]" />

          <div className="absolute inset-y-0 right-[18%] w-px bg-gradient-to-b from-transparent via-[#F1BD55]/12 to-transparent blur-[1px]" />

        </div>

        {/* ENCABEZADO */}

        <header
          className="ldp-stable-header relative isolate z-10 flex flex-col gap-3 overflow-hidden border-b border-[#CFA044]/20 px-4 py-3 sm:flex-row sm:items-center sm:gap-4 sm:px-5 lg:px-6"
          style={{
            background:
              'linear-gradient(105deg, rgba(8,8,7,.97), rgba(18,14,9,.94) 68%, rgba(19,14,7,.87))',
          }}
        >

          <div className="pointer-events-none absolute -right-16 -top-24 h-44 w-44 rounded-full bg-[#C68E26]/10 blur-3xl" />

          <div
  data-logo-ldp="original"
  className="flex shrink-0 items-center justify-center self-start sm:self-auto"
  style={{
    width: "clamp(165px, 18vw, 205px)",
    maxWidth: "100%",
    background: "transparent",
    border: "none",
    padding: 0,
    margin: 0,
    boxShadow: "none"
  }}
>
  <img
    src={logo}
    alt="Neum&aacute;ticos y Llantas del Pac&iacute;fico"
    draggable={false}
    style={{
      display: "block",
      width: "100%",
      height: "auto",
      maxHeight: "76px",
      objectFit: "contain",
      objectPosition: "center",
      background: "transparent",
      border: "none",
      padding: 0,
      margin: 0,
      filter: "drop-shadow(0 3px 6px rgba(0,0,0,0.25))"
    }}
  />
</div>

          <div className="hidden h-14 w-px shrink-0 bg-gradient-to-b from-transparent via-[#E0AE40]/60 to-transparent sm:block" />

          <div className="relative min-w-0 flex-1">

            <div className="mb-1 flex items-center gap-2">

              <span className="h-1.5 w-1.5 rounded-full bg-yellow-400 shadow-[0_0_8px_rgba(242,178,40,.65)]" />

              <p className="text-[11px] font-extrabold uppercase tracking-[0.20em] text-[#EED19A]">
                Servicio al cliente
              </p>

            </div>

            <h1
  className="uppercase text-white"
  style={{
    fontFamily: "'Russo One', Arial, sans-serif",
    fontWeight: 400,
    fontSize: "clamp(21px, 3.15vw, 37px)",
    lineHeight: 1.15,
    letterSpacing: "0.005em",
    wordSpacing: "0.04em",
    whiteSpace: "normal"
  }}
>
  <span
    style={{
      whiteSpace: "nowrap",
      color: "#FFFFFF"
    }}
  >
    TU COMPRA,
  </span>{' '}

  <span
    style={{
      whiteSpace: "nowrap",
      color: "#FFD21A"
    }}
  >
    EN RUTA.
  </span>
</h1>

            <p className="mt-2 text-[13px] font-medium leading-relaxed text-white/70 sm:text-[14px]">
              Cada etapa de tu compra, un paso más cerca de ti.
            </p>

          </div>

        </header>

        {/* CONTENIDO PRINCIPAL */}

        <main className="ldp-stable-main relative z-10 p-3 sm:p-4">

          <div className="ldp-stable-grid grid grid-cols-1 items-stretch gap-3 lg:grid-cols-[0.92fr_1.08fr]">

            {/* PANEL DE BÚSQUEDA */}

            <section className="ldp-stable-search relative flex flex-col overflow-hidden rounded-[20px] border border-[#BC903E]/25 bg-[#15120E]/95 shadow-lg backdrop-blur-md">

              <div className="pointer-events-none absolute -right-14 -top-16 h-40 w-40 rounded-full bg-[#C68E26]/10 blur-3xl" />

              <div className="relative flex items-center gap-3 border-b border-white/10 px-4 py-4 sm:px-5">

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#CFA044]/35 bg-[#C68E26]/15 text-[#FFD15A]">
                  <PlanoLDP n={0} size={41} />
                </div>

                <div className="min-w-0">

                  <p className="text-[11px] font-bold uppercase tracking-[0.17em] text-[#FFD15A]">
                    Consulta en línea
                  </p>

                  <h2 className="mt-0.5 text-lg font-black text-white sm:text-xl">
                    Tu pedido, a un clic
                  </h2>

                  <p className="mt-1 text-[13px] text-white/65">
                    Descubre en qué etapa se encuentra tu compra.
                  </p>

                </div>

              </div>

              <form
  onSubmit={handleSearch}
  className="ldpBar27"
>
  <style>{`
    .ldpBar27 {
      padding: clamp(14px, 3vw, 24px);
      min-width: 0;
      container-type: inline-size;
    }

    .ldpBar27 label {
      display: block;
      color: white;
      font-weight: 700;
      margin-bottom: 12px;
    }

    .ldpBar27 .barra {
      position: relative;
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 6px 6px 14px;
      background: #15120fed;
      border: 1px solid #bb9448;
      border-radius: 22px;
      transition: box-shadow .25s;
    }

    .ldpBar27 .barra:before {
      content: "";
      position: absolute;
      top: -1px;
      left: 7%;
      width: 23%;
      height: 2px;
      background: linear-gradient(
        90deg,
        transparent,
        #ffe26b,
        transparent
      );
      filter: drop-shadow(0 0 4px gold);
      animation: brillo27 4s ease-in-out infinite alternate;
      pointer-events: none;
    }

    @keyframes brillo27 {
      to {
        left: 70%;
      }
    }

    .ldpBar27 .barra:focus-within {
      border-color: #ffda00;
      box-shadow: 0 0 0 4px #ffda001a;
    }

    .ldpBar27 svg {
      flex: none;
    }

    .ldpBar27 input {
      flex: 1;
      min-width: 0;
      width: 0;
      background: transparent;
      border: none;
      outline: none;
      box-shadow: none;
      color: white;
      caret-color: gold;
      font-size: 16px;
      font-weight: 600;
      padding: 0 3px;
    }

    .ldpBar27 button {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      flex: none;
      cursor: pointer;
    }

    .ldpBar27 button:focus-visible {
      outline: 2px solid white;
      outline-offset: 2px;
    }

    .ldpBar27 .limpiar {
      width: 32px;
      height: 40px;
      color: #bbb;
      font-size: 24px;
    }

    .ldpBar27 .buscar {
      background: #ffda00;
      color: #090909;
      height: 48px;
      padding: 0 16px;
      border-radius: 16px;
      font-size: 14px;
      font-weight: 800;
    }

    .ldpBar27 .buscar:hover {
      background: #ffe65b;
    }

    .ldpBar27 .buscar svg {
      transition: transform .25s;
    }

    .ldpBar27 .buscar:hover svg {
      transform: translateX(3px);
    }

    .ldpBar27 button:disabled {
      opacity: .65;
      cursor: wait;
    }

    .ldpBar27 p {
      margin: 12px 0 20px;
      color: #ccc;
      font-size: 12px;
      line-height: 1.6;
    }

    .ldpBar27 .seguro {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      color: #eee;
      font-size: 12px;
    }

    @container (max-width: 410px) {
      .ldpBar27 .buscar span {
        display: none;
      }

      .ldpBar27 .buscar {
        width: 46px;
        padding: 0;
      }
    }

    @container (max-width: 300px) {
      .ldpBar27 .barra > svg {
        display: none;
      }

      .ldpBar27 .barra {
        padding-left: 8px;
        gap: 2px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .ldpBar27 .barra:before {
        animation: none;
      }

      .ldpBar27 .buscar svg {
        transition: none;
      }
    }
  `}</style>

  <label htmlFor="numero-seguimiento">
    Referencia o folio
  </label>

  <p
    id="ldp-guia-busqueda"
    className="mb-3 text-[13px] leading-relaxed text-[#BFB8AA]"
  >
    Ingresa el número de tu factura, orden de venta
    o referencia de compra.
  </p>

  <div className="barra">

    <Search
      size={21}
      color="#ffda00"
      aria-hidden="true"
    />

    <input
      id="numero-seguimiento"
      type="text"
      maxLength={40}
      autoComplete="off"
      spellCheck={false}
      value={searchNumber}
      onChange={e => setSearchNumber(e.target.value)}
      readOnly={loading || verifying}
      aria-describedby="ldp-guia-busqueda"
    />

    {searchNumber && !loading && !verifying && (
      <button
        type="button"
        className="limpiar"
        aria-label="Limpiar"
        onClick={e => {
          setSearchNumber("");
          e.currentTarget.form.querySelector("input").focus();
        }}
      >
        &times;
      </button>
    )}

    <button
      type="submit"
      className="buscar"
      disabled={loading || verifying}
      aria-label={
        loading ? "Buscando pedido" : "Buscar pedido"
      }
    >
      <span>
        {loading ? "Buscando..." : "Buscar"}
      </span>

      {loading ? (
        <Truck size={19} />
      ) : (
        <ArrowRight size={19} />
      )}
    </button>

  </div>

  <details
    className="
      mt-3
      rounded-xl
      border border-[#CFA044]/15
      bg-[#211A10]/55
    "
  >

    <summary
      className="
        cursor-pointer
        px-3 py-3
        text-[13px]
        font-semibold
        text-[#FFD15A]
      "
    >

      ¿Dónde encuentro mi número?

    </summary>

    <div
      id="ayuda27"
      className="space-y-3 px-3 pb-4"
    >

      <div className="border-t border-white/10 pt-3">

        <p className="text-[13px] font-bold text-[#E5C46C]">

          Factura

        </p>

        <p className="mt-1 text-xs leading-relaxed text-white/65">

          Busca el número de folio en tu documento de compra.

        </p>

      </div>

      <div>

        <p className="text-[13px] font-bold text-[#E5C46C]">

          Referencia de compra

        </p>

        <p className="mt-1 text-xs leading-relaxed text-white/65">

          Encuéntrala en la confirmación de tu pedido por internet.

        </p>

      </div>

      <div>

        <p className="text-[13px] font-bold text-[#E5C46C]">

          Orden de venta

        </p>

        <p className="mt-1 text-xs leading-relaxed text-white/65">

          Usa el número indicado en el documento entregado por tu vendedor.

        </p>

      </div>

      <p
        className="
          border-t border-white/10
          pt-3 text-[11px]
          leading-relaxed text-white/50
        "
      >

        También puedes buscar con tu factura de reserva o guía de despacho, si dispones de ellas.

      </p>

    </div>

  </details>

</form>

            </section>

            {/* PANEL DE RESULTADOS */}

            <section
              aria-label="Resultado de seguimiento" tabIndex={0}
              className="ldp-stable-results relative overflow-hidden rounded-[20px] border border-[#BC903E]/25 bg-[#0C0A08]/95 shadow-lg backdrop-blur-md"
            >

              {/* CAMIONETA ANIMADA */}

              {loading && (
                <div
                  role="status"
                  className="flex h-full min-h-[320px] flex-col items-center justify-center gap-4 p-6 text-center"
                >

                  <svg
                    viewBox="0 0 320 100"
                    className="w-full max-w-[330px] overflow-hidden"
                    aria-hidden="true"
                  >

                    <style>{`
                      @keyframes ldpAvanzar {
                        from {
                          transform: translateX(-155px);
                        }
                        to {
                          transform: translateX(325px);
                        }
                      }

                      @keyframes ldpRodar {
                        from {
                          transform: rotate(0deg);
                        }
                        to {
                          transform: rotate(360deg);
                        }
                      }

                      .ldp-camioneta {
                        animation: ldpAvanzar 4s linear -1.92s infinite;
                      }

                      .ldp-rueda {
                        transform-box: fill-box;
                        transform-origin: center;
                        animation: ldpRodar .63s linear infinite;
                      }

                      @media (prefers-reduced-motion: reduce) {
                        .ldp-camioneta,
                        .ldp-rueda {
                          animation: none;
                        }

                        .ldp-camioneta {
                          transform: translateX(76px);
                        }
                      }
                    `}</style>

                    <defs>
                      <linearGradient
                        id="ldpPintura"
                        x2="0%"
                        y2="100%"
                      >
                        <stop stopColor="#FFE985" />
                        <stop offset="45%" stopColor="#FFD21A" />
                        <stop offset="100%" stopColor="#D99A20" />
                      </linearGradient>
                    </defs>

                    <path
                      d="M0 81H320"
                      stroke="white"
                      opacity=".25"
                    />

                    <path
                      d="M0 89H320"
                      stroke="#FFD21A"
                      strokeWidth="2"
                      strokeDasharray="20 13"
                      opacity=".65"
                    />

                    <g className="ldp-camioneta">

                      <path
                        d="M0 31H18 M7 42H18 M3 53H18"
                        stroke="#FFD21A"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />

                      <rect
                        x="23"
                        y="13"
                        width="77"
                        height="54"
                        rx="6"
                        fill="url(#ldpPintura)"
                      />

                      <image
                        href={logo}
                        x="28"
                        y="22"
                        width="67"
                        height="35"
                        preserveAspectRatio="xMidYMid meet"
                      />

                      <path
                        d="M102 29H120Q124 29 127 34L140 51Q144 53 144 58V68H102Z"
                        fill="url(#ldpPintura)"
                      />

                      <path
                        d="M108 35H121L133 51H108Z"
                        fill="#19242D"
                      />

                      <path
                        d="M111 38H119L126 47"
                        fill="none"
                        stroke="#647582"
                      />

                      <rect
                        x="108"
                        y="55"
                        width="8"
                        height="2"
                        rx="1"
                        fill="#493800"
                      />

                      <rect
                        x="138"
                        y="56"
                        width="6"
                        height="5"
                        rx="1"
                        fill="#FFFCE0"
                      />

                      <rect
                        x="23"
                        y="55"
                        width="4"
                        height="7"
                        rx="1"
                        fill="#EF4444"
                      />

                      <rect
                        x="21"
                        y="65"
                        width="125"
                        height="5"
                        rx="2"
                        fill="#464646"
                      />

                      {[46, 121].map((x) => (
                        <g
                          key={x}
                          transform={`translate(${x} 69)`}
                        >

                          <g className="ldp-rueda">

                            <circle
                              r="11"
                              fill="#111"
                              stroke="#666"
                              strokeWidth="2"
                            />

                            <circle r="7" fill="#CED2D6" />

                            <path
                              d="M-6 0H6 M0 -6V6 M-4 -4L4 4 M4 -4L-4 4"
                              stroke="#343434"
                              strokeWidth="2"
                            />

                            <circle r="2.5" fill="#FFD21A" />

                            <circle cy="-8.5" r="1" fill="#AAA" />

                          </g>

                        </g>
                      ))}

                    </g>

                  </svg>

                  <p className="text-sm text-white/75">
                    Consultando tu pedido...
                  </p>

                </div>
              )}

              {/* ERROR */}

              {!loading && error && (
                <FeedbackState
                  choices={choices}
                  onChoose={(choice) =>
                    handleSearch(null, choice)
                  }
                  type={errorType || 'server'}
                  onRetry={handleRetry}
                />
              )}

              {/* PANTALLA INICIAL */}

              {!loading && !order && !error && (
                <div className="flex h-full min-h-[320px] items-center justify-center p-4 sm:p-5">

                  <div className="w-full max-w-[500px] rounded-[22px] border border-[#CFA044]/55 bg-[#0B0907]/85 px-5 py-6 text-center shadow-[0_10px_35px_rgba(0,0,0,0.25)]">

                    <div className="mx-auto flex h-[74px] w-[74px] items-center justify-center rounded-[22px] border border-[#CFA044]/30 bg-[#30220E]/75">

                      <PlanoLDP n={3} size={60} />

                    </div>

                    <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFD15A]">
                      Seguimiento en línea
                    </p>

                    <h3 className="mt-2 text-[22px] font-black text-white">
                      Tu pedido, paso a paso
                    </h3>

                    <p className="mx-auto mt-2 max-w-[360px] text-sm leading-relaxed text-white/60">
                      Consulta el avance de tu compra de forma simple, clara y ordenada.
                    </p>

                    <div className="mt-5 grid gap-2 sm:grid-cols-3">

                      <div className="rounded-xl border border-white/10 bg-[#241B10]/55 px-3 py-3">

                        <PlanoLDP n={1} size={46} />

                        <p className="text-[12px] font-bold text-white">
                          Recibido
                        </p>

                        <p className="mt-1 text-[12px] leading-relaxed text-white/55">
                          Tu compra ingresa al sistema.
                        </p>

                      </div>

                      <div className="rounded-xl border border-white/10 bg-[#241B10]/55 px-3 py-3">

                        <PlanoLDP n={2} size={46} />

                        <p className="text-[12px] font-bold text-white">
                          Preparación
                        </p>

                        <p className="mt-1 text-[12px] leading-relaxed text-white/55">
                          Se organiza para despacho o retiro.
                        </p>

                      </div>

                      <div className="rounded-xl border border-white/10 bg-[#241B10]/55 px-3 py-3">

                        <PlanoLDP n={3} size={46} />

                        <p className="text-[12px] font-bold text-white">
                          Entrega
                        </p>

                        <p className="mt-1 text-[12px] leading-relaxed text-white/55">
                          Revisa el estado final del pedido.
                        </p>

                      </div>

                    </div>

                    <div className="mt-5 rounded-xl border border-[#CFA044]/20 bg-[#241A0B]/68 px-4 py-3 text-left">

                      <div className="flex items-start gap-3">

                        <BadgeInfo
                          size={18}
                          className="mt-0.5 shrink-0 text-[#FFD15A]"
                        />

                        <div>

                          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#FFD15A]">
                            Qué puedes consultar
                          </p>

                          <p className="mt-1 text-[12px] leading-relaxed text-white/65">
                            Estado del pedido, modalidad de entrega, dirección visible y seguimiento del transporte cuando corresponda.
                          </p>

                        </div>

                      </div>

                    </div>

                  </div>

                </div>
              )}

              {/* PEDIDO ENCONTRADO */}

              {!loading && order && (
                <div className="ldp-stable-order flex h-full flex-col">

                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">

                    <div>

                      <p className="text-[11px] font-semibold uppercase tracking-wider text-white/55">
                        {order.purchase?.reference
                          ? 'Número de referencia'
                          : order.orderNumber
                          ? 'Orden de venta'
                          : order.searchedDocument?.label ||
                            'Documento'}
                      </p>

                      <h2 className="mt-1 text-[28px] font-black leading-none text-[#FFE077]">
                        #{order.purchase?.reference ||
                          order.orderNumber ||
                          order.searchedDocument?.number}
                      </h2>

                    </div>

                    <div
                      className={`inline-flex max-w-full items-center gap-1.5 rounded-xl border px-3 py-2 text-[11px] font-extrabold ${
                        cancelled
                          ? 'border-red-400/50 bg-red-500/20 text-red-200'
                          : 'border-[#CFA044]/40 bg-[#C68E26]/15 text-[#FFDE85]'
                      }`}
                    >

                      {cancelled ? (
                        <XCircle size={15} />
                      ) : (
                        <span className="h-2 w-2 rounded-full bg-yellow-400" />
                      )}

                      {effectiveStatus?.label ||
                        order.statusMessage ||
                        'En seguimiento'}

                    </div>

                  </div>

                  {/* ===================================
                      CLIENTE Y DIRECCIÓN COMPACTA
                      =================================== */}

                  {(
                    customerName ||
                    customerCardAddress ||
                    showDeliveryInfo ||
                    showAddressVerification
                  ) && (

                    <div className="px-3 pt-3 sm:px-4">

                      <div
                        className="
                          divide-y divide-white/10
                          rounded-xl
                          border border-[#CFA044]/25
                          bg-[#18140F]/90
                          px-3
                        "
                      >

                        {/* NOMBRE DEL CLIENTE */}

                        {customerName && (

                          <div className="py-3">

                            <div className="flex items-start gap-2.5">

                              <UserRound
                                size={17}
                                className="
                                  mt-0.5 shrink-0
                                  text-[#FFD15A]
                                "
                              />

                              <div className="min-w-0 flex-1">

                                <p
                                  className="
                                    mb-1
                                    text-[11px]
                                    font-medium
                                    text-white/60
                                  "
                                >
                                  Nombre del cliente
                                </p>

                                <p
                                  className="
                                    break-words
                                    text-[14px]
                                    font-extrabold
                                    leading-snug
                                    text-white
                                  "
                                >
                                  {customerName}
                                </p>

                              </div>

                            </div>

                          </div>

                        )}

                        {/* DIRECCION DEL CLIENTE */}

                        <div className="py-2.5">

                          <div className="flex items-start gap-2.5">

                            <MapPin
                              size={17}
                              className="
                                mt-0.5 shrink-0
                                text-[#FFD15A]
                              "
                            />

                            <div className="min-w-0 flex-1">

                              <p
                                className="
                                  mb-1
                                  text-[11px]
                                  font-medium
                                  text-white/60
                                "
                              >

                                {pickup
                                  ? "Dirección de retiro"
                                  : usingCustomerMasterAddress ? "Dirección registrada en SAP" : "Dirección de despacho"}

                              </p>

                              {customerCardAddress ? (

                                <p
                                  className="
                                    break-words
                                    text-[13px]
                                    font-semibold
                                    leading-relaxed
                                    text-white
                                    [overflow-wrap:anywhere]
                                  "
                                >

                                  {customerCardAddress}

                                </p>

                              ) : (

                                <>

                                  {destinationCity && (

                                    <p
                                      className="
                                        mb-1
                                        text-[13px]
                                        font-semibold
                                        text-white
                                      "
                                    >

                                      {formatAddress(destinationCity)}

                                    </p>

                                  )}

                                  <p
                                    className="
                                      text-[12px]
                                      leading-relaxed
                                      text-white/50
                                    "
                                  >

                                    {customerCardProtected

                                      ? "La dirección completa está protegida para el comprador."

                                      : "Dirección aún no disponible."}

                                  </p>

                                </>

                              )}

                            </div>

                          </div>

                          {/* VERIFICACION DE DIRECCION */}

                          <VerifyAddressForm
                            available={showAddressVerification}
                            onVerify={handleVerify}
                            value={verificationCode}
                            onChange={setVerificationCode}
                            verifying={verifying}
                            error={verificationError}
                          />

                        </div>

                        {/* MODALIDAD DE RETIRO O ENTREGA */}

                        {showDeliveryInfo &&
                          deliveryMode &&
                          !(
                            esPDQ &&
                            mostrarGuia &&
                            /^(transporte\s+)?pdq$/i.test(
                              deliveryMode
                            )
                          ) && (

                          <div
                            className="
                              flex flex-wrap
                              items-center
                              gap-2
                              py-2.5
                            "
                          >

                            {pickup ? (

                              <Store
                                size={16}
                                className="text-[#FFD15A]"
                              />

                            ) : (

                              <Truck
                                size={16}
                                className="text-[#FFD15A]"
                              />

                            )}

                            <span className="text-[11px] text-white/60">

                              Modalidad de entrega

                            </span>

                            <span
                              className="
                                text-[12px]
                                font-bold
                                text-[#FFD15A]
                              "
                            >

                              {pickup

                                ? "Retiro por cliente"

                                : /despacho/i.test(deliveryMode)

                                  ? "Despacho a domicilio"

                                  : deliveryMode}

                            </span>

                          </div>

                        )}

                      </div>

                    </div>

                  )}
                  {mostrarGuia && (

    <section
      data-envio="transporte-oficial"
      data-version="ldp-pdq-gold"
      aria-label="Transporte"
      className="
        mx-3 my-2
        rounded-2xl
        border border-[#957031]/65
        bg-[#110f0c]
        p-3
        text-white
      "
    >

      <div
        className="
          flex flex-wrap
          items-center
          gap-x-3 gap-y-2
        "
      >

        {/* TRANSPORTE Y ODT */}

        <div
          className="
            flex min-w-0 flex-[1_1_230px]
            items-center gap-3
          "
        >

          {/* ICONO */}

          <div
            className="
              grid h-11 w-11 shrink-0
              place-items-center
              rounded-xl
              border border-[#69532A]
              bg-[#272014]
            "
          >

            <Truck
              size={25}
              strokeWidth={1.8}
              className="text-[#FFDA00]"
              aria-hidden="true"
            />

          </div>

          {/* INFORMACION DE SEGUIMIENTO */}

          <div className="grid min-w-0 flex-1 gap-2">

            {guias.map((code, index) => (

              <div
                key={code}
                className="
                  flex min-w-0 flex-wrap
                  items-center justify-between
                  gap-x-3 gap-y-2
                "
              >

                <div className="min-w-0 flex-1">

                  <div className="flex items-center gap-2">

                    {index === 0 && (

                      <strong
                        className="
                          text-sm
                          font-extrabold
                          text-white
                        "
                      >

                        {esPDQ
                          ? "PDQ"
                          : empresa || "Transporte"}

                      </strong>

                    )}

                    <span
                      className="
                        text-[10px]
                        font-semibold
                        uppercase
                        tracking-wide
                        text-[#B4A68B]
                      "
                    >

                      {esPDQ
                        ? "N° ODT"
                        : "N° Seguimiento"}

                    </span>

                  </div>

                  <p
                    className="
                      mt-1
                      text-[15px]
                      font-extrabold
                      tabular-nums
                      tracking-wide
                      text-[#FFE077]
                      [overflow-wrap:anywhere]
                    "
                  >

                    {code}

                  </p>

                </div>

                {/* BOTON COPIAR - TONOS DORADOS */}

                <button
                  type="button"
                  onClick={() => handleCopyTracking(code)}
                  aria-label={`Copiar número ${code}`}
                  className={`
                    inline-flex
                    min-h-10
                    shrink-0
                    items-center
                    justify-center
                    gap-1.5
                    rounded-xl
                    border
                    px-3
                    text-[12px]
                    font-bold
                    transition-all
                    duration-200
                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-yellow-400

                    ${
                      copied === code

                        ? 'border-[#C99C45] bg-[#3A2E16] text-[#FFE077]'

                        : 'border-[#70592F] bg-[#292115] text-[#D6B76A] hover:border-[#C99C45] hover:text-[#FFE077]'
                    }
                  `}
                >

                  {copied === code ? (

                    <Check
                      size={14}
                      strokeWidth={2.4}
                    />

                  ) : (

                    <CopyTrackingIcon size={14} />

                  )}

                  <span aria-live="polite">

                    {copied === code
                      ? "Copiado"
                      : "Copiar"}

                  </span>

                </button>

              </div>

            ))}

          </div>

        </div>

        {/* BOTON RASTREAR */}

        {enlace && (

          <a
            href={enlace}
            target="_blank"
            rel="noopener noreferrer"

            onClick={() => {

              if (
                esPDQ &&
                guias.length === 1
              ) {

                void handleCopyTracking(guias[0]);

              }

            }}

            className="
              ml-auto
              inline-flex
              min-h-10
              shrink-0
              items-center
              justify-center
              gap-2
              rounded-xl
              bg-[#FFDA00]
              px-4
              text-[13px]
              font-extrabold
              text-[#15120B]
              transition-colors
              hover:bg-[#FFE85C]
              active:scale-95
              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-yellow-200
            "
          >

            Rastrear

            <ExternalLink size={15} />

          </a>

        )}

      </div>

      {/* INSTRUCCION DE SEGUIMIENTO */}

      {esPDQ && enlace && (

        <div
          className="
            mt-3
            flex items-start
            gap-2
            border-t border-[#3A3020]
            pt-2.5
          "
        >

          <BadgeInfo
            size={13}
            className="
              mt-0.5
              shrink-0
              text-[#D4B364]
            "
          />

          <p
            className="
              text-[11px]
              leading-relaxed
              text-[#B9AE94]
            "
          >

            {guias.length > 1

              ? "Copia la ODT que deseas consultar y pégala en PDQ."

              : "Copia tu ODT y pégala en PDQ para consultar tu envío."}

          </p>

        </div>

      )}

    </section>

  )}

{/* ESTADO DEL PEDIDO */}

                  <div className="ldp-stable-timeline flex-1 border-t border-white/10 px-3 pb-4 pt-4 sm:px-4">

                    <div className="mb-5 flex items-center gap-2">

                      <MapPinned
                        size={17}
                        className="text-[#F4C65A]"
                      />

                      <h3 className="text-sm font-black text-white">
                        Estado del pedido
                      </h3>

                    </div>

                    {cancelled ? (
                      <div
                        role="status"
                        className="rounded-xl border border-red-400/30 bg-red-950/40 p-4"
                      >

                        <div className="flex items-start gap-3">

                          <XCircle
                            size={24}
                            className="shrink-0 text-red-400"
                          />

                          <div>

                            <p className="text-base font-extrabold text-red-100">
                              {STATUS_VIEW.CERRADO.title}
                            </p>

                            <p className="mt-1 text-xs leading-relaxed text-red-100/80">
                              {STATUS_VIEW.CERRADO.detail}
                            </p>

                          </div>

                        </div>

                      </div>
                    ) : (
                      <>

                        <Timeline
                          steps={displayedSteps}
                          currentStep={currentStep}
                        />

                        {(
                          <div className="ldp-stable-update mt-5 rounded-xl border border-[#CFA044]/40 bg-[#2C200F]/82 p-3.5 sm:p-4">

                            <div className="mb-1.5 flex items-center gap-2">

                              <span className="h-1.5 w-1.5 rounded-full bg-yellow-400" />

                              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#FFD15A]">
                                Actualización de tu pedido
                              </span>

                            </div>

                            <p className="text-[15px] font-extrabold leading-snug text-white sm:text-[17px]">

                              {updateMessage.title ||
                                order.statusMessage ||
                                'Tu pedido está en seguimiento'}

                            </p>

                            {updateMessage.detail && (
                              <p className="mt-1.5 text-xs leading-relaxed text-white/75 sm:text-[13px]">
                                {updateMessage.detail}
                              </p>
                            )}

                          </div>
                        )}

                      </>
                    )}

                  </div>

                  {/* PRODUCTOS */}

                  <ProductosLDP order={order} />

                </div>
              )}

            </section>

          </div>

          {/* PIE CORPORATIVO */}

          <div className="ldp-stable-footer mt-3 flex items-center justify-center gap-2 text-center">

            <Sparkles
              size={14}
              className="text-[#FFD15A]"
            />

            <p className="text-[11px] font-medium tracking-wide text-white/55">
              Neumáticos y Llantas del Pacífico · Seguimiento de pedidos
            </p>

          </div>

        </main>

      </div>

    </div>
  );
}

// ==========================================
// PRODUCTOS DE LA COMPRA
// ==========================================

function ProductosLDP({order}) {

  const [pos, setPos] = useState({
    i: 0,
    d: 1
  });

  const lista = a =>
    Array.isArray(a)
      ? a.map(p =>
          typeof p === "string"
            ? p.trim()
            : String(p?.description ?? "").trim() ||
              String(p?.code ?? "").trim()
        ).filter(Boolean)
      : [];

  let items = lista(order?.purchase?.products);

  if (!items.length) {
    items = lista(order?.purchaseDetails?.products);
  }

  const total = items.length;

  if (!total) return null;

  const i = Math.min(pos.i, total - 1);

  const texto = items[i];

  const m = texto.match(
    /^((?:P|LT)?\d{3}\s*\/\s*\d{2,3}\s*Z?R\s*\d{2}(?:\.5)?(?:C|LT)?)\b(?:\s+(\d{2,3}(?:\/\d{2,3})?[A-Z]))?(?=\s|$)/i
  );

  const resto = m
    ? texto.slice(m[0].length).trim()
    : "";

  const primero = Math.max(
    0,
    Math.min(i - 3, total - 7)
  );

  function mover(d) {

    if (total > 1) {

      setPos({
        i: (i + d + total) % total,
        d: Math.sign(d)
      });

    }

  }

  function flecha(d) {

    return total > 1 && (

      <button
        type="button"
        className="flecha"
        aria-label={
          d < 0
            ? "Producto anterior"
            : "Producto siguiente"
        }
        onClick={() => mover(d)}
      >

        <ArrowRight
          size={18}
          aria-hidden="true"
          style={{
            transform:
              d < 0
                ? "rotate(180deg)"
                : "none"
          }}
        />

      </button>

    );

  }

  function inicio(e) {

    const t = e.touches[0];

    e.currentTarget.dataset.xy =
      e.touches.length === 1
        ? t.clientX + "," + t.clientY
        : "";

  }

  function fin(e) {

    const a = e.currentTarget.dataset;

    if (!a.xy) return;

    const [x, y] = a.xy.split(",").map(Number);

    delete a.xy;

    const t = e.changedTouches[0];

    const dx = t.clientX - x;

    if (
      Math.abs(dx) > 38 &&
      Math.abs(dx) > 1.4 * Math.abs(t.clientY - y)
    ) {
      mover(dx < 0 ? 1 : -1);
    }

  }

  return (

    <section
      className="ldp-carrusel"
      aria-label="Detalle de tu compra"
      aria-roledescription="carrusel"
      onKeyDown={e => {

        if (["ArrowDown", "ArrowUp"].includes(e.key)) {

          const box = e.currentTarget.querySelector(".ficha");

          if (box.scrollHeight > box.clientHeight) {

            e.preventDefault();

            box.scrollTop +=
              e.key === "ArrowDown" ? 32 : -32;
          }
        }

        if (["ArrowLeft", "ArrowRight"].includes(e.key)) {

          e.preventDefault();

          mover(e.key === "ArrowLeft" ? -1 : 1);

        }

      }}
    >

      <style>{`

        .ldp-carrusel {
          border-top: 1px solid #ffffff20;
          padding: 10px 12px;
          container-type: inline-size;
        }

        .ldp-carrusel .fila {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .ldp-carrusel button {
          display: grid;
          place-items: center;
          flex: none;
          color: #ffda00;
          cursor: pointer;
          transition: all .25s ease;
        }

        .ldp-carrusel .flecha {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          border: 1px solid #ffda0070;
          background: #ffda0008;
        }

        .ldp-carrusel button:hover {
          background: #ffda0020;
        }

        .ldp-carrusel .flecha:hover {
          border-color: #ffda00;
          box-shadow: 0 0 14px #ffda0030;
          transform: scale(1.06);
        }

        .ldp-carrusel :focus-visible {
          outline: 2px solid gold;
          outline-offset: 2px;
        }

        .ldp-carrusel .zona {
          flex: 1;
          min-width: 0;
          touch-action: pan-y pinch-zoom;
          overflow: hidden;
        }

        .ldp-carrusel .ficha {
          height: 84px;
          overflow: auto;
          justify-content: center;
          scrollbar-width: thin;
          scrollbar-color: #d8ab38 transparent;
        }

        .ldp-carrusel .ficha > div {
          min-width: 0;
          align-self: flex-start;
          margin-block: auto;
          overflow-wrap: anywhere;
        }

        .ldp-carrusel .puntos {
          justify-content: center;
          gap: 0;
        }

        .ldp-carrusel .puntos button {
          width: 25px;
          height: 25px;
          border-radius: 50%;
        }

        .ldp-carrusel .puntos button:before {
          content: '';
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #77736a;
          transition: all .25s ease;
        }

        .ldp-carrusel .puntos [aria-current=true]:before {
          background: #ffda00;
          width: 15px;
          border-radius: 8px;
          box-shadow: 0 0 8px #ffda0060;
        }

        @keyframes ldpFicha {

          from {
            opacity: .3;
            transform: translateX(var(--dx));
          }

          to {
            opacity: 1;
            transform: translateX(0);
          }

        }

        @media (prefers-reduced-motion: no-preference) {

          .ldp-carrusel .ficha {
            animation: ldpFicha .25s ease-out;
          }

        }

        @container (max-width: 360px) {

          .ldp-carrusel .ficha {
            height: 96px;
          }

          .ldp-carrusel .ficha > svg {
            display: none;
          }

        }

      `}</style>

      <div className="fila justify-between text-sm font-bold text-[#FFD15A]">

        <h3>
          Detalle de tu compra
        </h3>

        {total > 1 && (

          <span className="text-xs text-white/70">
            {i + 1} / {total}
          </span>

        )}

      </div>

      <div className="fila">

        {flecha(-1)}

        <div
          className="zona"
          tabIndex={0}
          aria-live="polite"
          aria-atomic="true"
          onTouchStart={inicio}
          onTouchEnd={fin}
          onTouchCancel={e => {
            delete e.currentTarget.dataset.xy;
          }}
        >

          <div
            className="fila ficha"
            key={i}
            role="group"
            aria-label={
              "Producto " + (i + 1) + " de " + total
            }
            style={{
              "--dx": pos.d * 16 + "px"
            }}
          >

            {m ? (

              <svg
                width="46"
                height="46"
                viewBox="0 0 40 40"
                className="shrink-0"
                aria-hidden="true"
                fill="none"
                stroke="#FFD15A"
                strokeWidth="1.6"
              >

                <circle
                  cx="20"
                  cy="20"
                  r="18"
                />

                <circle
                  cx="20"
                  cy="20"
                  r="15.5"
                  strokeDasharray="2 3"
                />

                <circle
                  cx="20"
                  cy="20"
                  r="12"
                  stroke="#FFF1CF"
                />

                <circle
                  cx="20"
                  cy="20"
                  r="3"
                />

                {[0,72,144,216,288].map(a => (

                  <path
                    key={a}
                    transform={"rotate("+a+" 20 20)"}
                    d="M19 17 L17 9 M21 17 L23 9"
                    stroke="#FFF1CF"
                  />

                ))}

              </svg>

            ) : (

              <Package
                size={26}
                color="#FFD15A"
                aria-hidden="true"
              />

            )}

            <div>

              <strong className="text-base text-white">

                {m ? m[1] : texto}

              </strong>

              {m?.[2] && (

                <span className="ml-2 rounded-md bg-yellow-400/10 px-2 py-1 text-xs font-bold text-[#FFDA47]">

                  {m[2]}

                </span>

              )}

              {resto && (

                <div className="mt-1 text-[13px] leading-5 text-white/75">

                  {resto}

                </div>

              )}

            </div>

          </div>

        </div>

        {flecha(1)}

      </div>

      {total > 1 && (

        <div className="fila puntos">

          {Array.from(
            {length: Math.min(7,total)},
            (_,k) => primero + k
          ).map(n => (

            <button
              type="button"
              key={n}
              aria-current={n === i}
              aria-label={"Ver producto " + (n + 1)}
              onClick={() => mover(n - i)}
            />

          ))}

        </div>

      )}

    </section>

  );

}

function PlanoLDP({ n, size = 46 }) {

  return (
    <svg
      viewBox="0 0 64 56"
      width={size}
      height={size * 0.875}
      aria-hidden="true"
      fill="none"
      stroke="#FFF1CF"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{
        display: "block",
        margin:
          n === 0 || size > 50
            ? "auto"
            : "0 auto 6px",
        maxWidth: "100%"
      }}
    >

      <path
        opacity=".55"
        strokeWidth="1.2"
        d="M5 48v6m0-3h31m0-3v6M54 7h8m-4-4v8"
      />

      <path
        d={["M24 7a20 20 0 1 0 0 40h6M24 7h7a20 20 0 0 1 20 20M31 47a20 20 0 1 1 20-20a20 20 0 0 1-20 20M31 41a14 14 0 1 1 0-28a14 14 0 1 1 0 28M31 30a3 3 0 1 0 0-6a3 3 0 1 0 0 6M31 24V13M34 26l10-4M33 30l6 8M29 30l-6 8M28 26l-10-4M7 17h7M4 27h7M7 37h7","M8 15a23 8 0 1 0 46 0a23 8 0 1 0-46 0M18 15a13 4 0 1 0 26 0a13 4 0 1 0-26 0M8 15v10c0 10 46 10 46 0V15M8 25v13c0 11 46 11 46 0V25M8 31c0 10 46 10 46 0M14 21v8m6-7v9m-6 6v5m6-4v6M46 22v7m0 7v7","M9 36V17q0-6 6-6h23q5 0 8 5l8 11 5 3v9h-4M9 34v5h4m12 0h18M36 12v26M41 16h4l7 10H41zM42 30h3M19 45a6 6 0 1 1 0-12a6 6 0 1 1 0 12M49 45a6 6 0 1 1 0-12a6 6 0 1 1 0 12"][Math.max(0,n-1)]}
      />

      <path
        d={["M55 36a9 9 0 1 1-18 0a9 9 0 1 1 18 0M53 43l8 8","M35 39l7 7 17-19","M46 9L31 22v24h7V22L52 11M31 26h7v6h-7z","M3 21h19M1 26h16M5 31h7"][n]}
        fill={n === 0 ? "#17130D" : "none"}
        stroke="#17130D"
        strokeWidth="6"
      />

      <path
        d={["M55 36a9 9 0 1 1-18 0a9 9 0 1 1 18 0M53 43l8 8","M35 39l7 7 17-19","M46 9L31 22v24h7V22L52 11M31 26h7v6h-7z","M3 21h19M1 26h16M5 31h7"][n]}
        stroke="#FFDA00"
        strokeWidth="3.5"
      />

    </svg>
  );
}


function direccionLDP(valor) {

  if (
    typeof valor !== "string" ||
    valor.length > 2000
  ) return "";

  const texto = valor.normalize("NFC").trim();

  const marca =
    /\bdirecci[o\u00f3]n(?:\s+de\s+(?:despacho|entrega|destino))?\s*[:,.=-]?\s*/giu;

  const marcas = [...texto.matchAll(marca)];

  if (marcas.length > 1) return "";

  const m = marcas[0];

  const resto = m
    ? texto.slice(m.index + m[0].length)
    : texto;

  const tramo = resto
    .replace(
      /\b(km\.?\s*\d+),(\d{1,2})\b/i,
      "$1.$2"
    )
    .split(/[,;|\r\n]|\s+[-\u2013\u2014]\s+/)[0]
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\.$/, "");

  if (!tramo || tramo.length > 110) {
    return "";
  }

  const clave = tramo
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();

  // INFORMACION INTERNA NO PERMITIDA

  const prohibido =
    /\b(tr|ot|ov|rut|fono|tel|telefono|cel|celular|contacto|llamar|cliente|pago|pagado|cobrar|flete|pdq|despach\w*|entregar?|retir\w*|transport\w*|factura|guia|pedido|orden|observ\w*|comentario|nota|correo|recibe|horario|codigo|clave|interno|referencia|atencion|whatsapp)\b/;

  if (prohibido.test(clave)) {
    return "";
  }

  // VALIDACION DE DIRECCIONES

  const calleConRango =
    /^([a-z]+ ){2,5}[0-9]{1,5}-[0-9]{1,5}$/;

  const inicioDireccion =
    /^(?:camino|ruta|carretera|calle|avenida|av\.?|pasaje|pje\.?|autopista|callejon|alameda)\s/;

  if (
    !calleConRango.test(clave) &&
    !inicioDireccion.test(clave)
  ) {
    return "";
  }

  const formatoDireccion =
    /^[\p{L}][\p{L} .'-]*(?:\s+\d{1,2}\s+de\s+[\p{L} ]+)?\s+(?:km\.?\s*\d{1,4}(?:\.\d{1,2})?|(?:n[\u00ba\u00b0]?\s*|#\s*)?\d{1,5}(?:-\d{1,5})?[a-z]?|s\/n)$/iu;

  if (!formatoDireccion.test(tramo)) {
    return "";
  }

  return tramo.replace(
    /\bkm\.?\s*(?=\d)/i,
    "KM "
  );
}
