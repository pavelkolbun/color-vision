'use client';

import React, { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { polyfillCountryFlagEmojis } from 'country-flag-emoji-polyfill';
import { getPhoneCountries, type PhoneCountry } from '../api/auth';

type Country = Pick<PhoneCountry, 'iso_code' | 'phone_code' | 'phone_mask_raw'>;

// Запасной список, если /auth/phone/countries недоступен.
const FALLBACK_COUNTRIES: Country[] = [
  { iso_code: 'RU', phone_code: '+7', phone_mask_raw: '912 345 67 89' },
  { iso_code: 'BY', phone_code: '+375', phone_mask_raw: '29 123 45 67' },
  { iso_code: 'KZ', phone_code: '+7', phone_mask_raw: '601 234 56 78' },
];

// Справочник стран один на приложение — грузим один раз и делим между всеми полями.
let countriesRequest: Promise<Country[]> | null = null;
const loadCountries = () => {
  countriesRequest ??= getPhoneCountries().catch(() => {
    countriesRequest = null; // при ошибке дадим повторить в следующий раз
    return [];
  });
  return countriesRequest;
};

const flagEmoji = (iso: string) =>
  String.fromCodePoint(...[...iso.toUpperCase()].map((c) => 0x1f1a5 + c.charCodeAt(0)));

export interface PhoneValue {
  countryIso: string;
  phoneCode: string;
  number: string;
}

export const EMPTY_PHONE: PhoneValue = { countryIso: 'RU', phoneCode: '+7', number: '' };

/** «+7 912 345 67 89» — для показа пользователю. */
export const formatPhone = (p: PhoneValue) => `${p.phoneCode} ${p.number}`;
/** «+79123456789» — для API. */
export const toApiPhone = (p: PhoneValue) => `${p.phoneCode}${p.number.replace(/\D/g, '')}`;

interface PhoneInputProps {
  value: PhoneValue;
  onChange: (value: PhoneValue) => void;
  required?: boolean;
  autoFocus?: boolean;
  placeholder?: string;
  'aria-label'?: string;
  'aria-describedby'?: string;
}

export const PhoneInput: React.FC<PhoneInputProps> = ({
  value,
  onChange,
  required,
  autoFocus,
  placeholder,
  'aria-label': ariaLabel = 'Номер телефона',
  'aria-describedby': describedBy,
}) => {
  const [countries, setCountries] = useState<Country[]>(FALLBACK_COUNTRIES);

  useEffect(() => {
    // Подключает шрифт с флагами, только если ОС не умеет рисовать флаги-эмодзи (Windows).
    polyfillCountryFlagEmojis('Twemoji Country Flags', '/fonts/TwemojiCountryFlags.woff2');
    let alive = true;
    loadCountries().then((list) => alive && list.length && setCountries(list));
    return () => {
      alive = false;
    };
  }, []);

  const country = countries.find((c) => c.iso_code === value.countryIso) ?? countries[0];

  return (
    <div className="flex gap-2">
      {/* Нативный select прозрачен и лежит поверх своей подписи: список стран остаётся системным
          (удобно на мобильных, доступно), а флаг, код и шеврон можно стилизовать отдельно. */}
      <div className="relative flex h-input items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 pr-3 pl-4 font-phone-code text-base text-slate-900 focus-within:border-purple-600">
        <span aria-hidden className="text-2xl leading-none">
          {flagEmoji(country.iso_code)}
        </span>
        <span aria-hidden>{country.phone_code}</span>
        <ChevronDown aria-hidden className="h-5 w-5 text-slate-500" />
        <select
          value={country.iso_code}
          onChange={(e) => {
            const c = countries.find((x) => x.iso_code === e.target.value) ?? country;
            onChange({ ...value, countryIso: c.iso_code, phoneCode: c.phone_code });
          }}
          aria-label="Код страны"
          className="absolute inset-0 cursor-pointer appearance-none opacity-0"
        >
          {countries.map((c) => (
            <option key={c.iso_code} value={c.iso_code}>
              {/* Windows Chrome игнорирует padding у <option>, без пробелов флаг прилипает к краю списка. */}
              {`\u00A0\u00A0${flagEmoji(c.iso_code)}\u00A0\u00A0${c.phone_code}`}
            </option>
          ))}
        </select>
      </div>

      <input
        type="tel"
        autoComplete="tel-national"
        required={required}
        autoFocus={autoFocus}
        value={value.number}
        onChange={(e) =>
          onChange({ ...value, countryIso: country.iso_code, phoneCode: country.phone_code, number: e.target.value })
        }
        placeholder={placeholder ?? country.phone_mask_raw}
        aria-label={ariaLabel}
        aria-describedby={describedBy}
        className="h-input min-w-0 flex-1 rounded-xl border border-input-border bg-white px-4 input-text text-slate-900 outline-none focus:border-purple-600"
      />
    </div>
  );
};
