'use client';

import type {
  DivisionDistrict,
  DivisionProvince,
  DivisionWard,
} from '../hooks/use-administrative-divisions';
import {
  getDivisionSelectState,
  toDivisionOptions,
} from '../utils/division-select.util';
import { AddressDivisionSelect } from './AddressDivisionSelect';

export type AdministrativeDivisionFieldsProps = {
  provinceId: number | '';
  districtId: number | '';
  wardCode: string;
  onProvinceChange: (id: string) => void;
  onDistrictChange: (id: string) => void;
  onWardChange: (code: string) => void;
  provinces: {
    isPending: boolean;
    error: unknown;
    data?: { data: DivisionProvince[] };
  };
  districts: {
    isPending: boolean;
    error: unknown;
    data?: { data: DivisionDistrict[] };
  };
  wards: {
    isPending: boolean;
    error: unknown;
    data?: { data: DivisionWard[] };
  };
  errors?: {
    provinceId?: string;
    districtId?: string;
    wardCode?: string;
  };
  disabled?: boolean;
  provinceLabel?: string;
  districtLabel?: string;
  wardLabel?: string;
  rounded?: boolean;
  className?: string;
  errorClassName?: string;
};

export function AdministrativeDivisionFields({
  provinceId,
  districtId,
  wardCode,
  onProvinceChange,
  onDistrictChange,
  onWardChange,
  provinces,
  districts,
  wards,
  errors,
  disabled = false,
  provinceLabel = 'Province / City',
  districtLabel = 'District',
  wardLabel = 'Ward / Commune',
  rounded = false,
  className = '',
  errorClassName = 'text-destructive',
}: AdministrativeDivisionFieldsProps) {
  const provinceOptions = toDivisionOptions(
    provinces.data?.data,
    (p) => String(p.id),
    (p) => p.name,
  );
  const districtOptions = toDivisionOptions(
    districts.data?.data,
    (d) => String(d.id),
    (d) => d.name,
  );
  const wardOptions = toDivisionOptions(
    wards.data?.data,
    (w) => w.code,
    (w) => w.name,
  );

  const provinceState = getDivisionSelectState({
    query: provinces,
    disabled,
    loadingText: 'Loading provinces…',
    idleText: 'Type to search province or city…',
  });
  const districtState = getDivisionSelectState({
    query: districts,
    parentSelected: !!provinceId,
    disabled,
    missingParentText: 'Please select a province or city first',
    loadingText: 'Loading districts…',
    idleText: 'Type to search district…',
  });
  const wardState = getDivisionSelectState({
    query: wards,
    parentSelected: !!districtId,
    disabled,
    missingParentText: 'Please select a district first',
    loadingText: 'Loading wards…',
    idleText: 'Type to search ward or commune…',
  });

  return (
    <div className={`space-y-6 ${className}`}>
      <input type="hidden" name="provinceId" value={provinceId} />
      <input type="hidden" name="districtId" value={districtId} />
      <input type="hidden" name="wardCode" value={wardCode} />

      <AddressDivisionSelect
        label={provinceLabel}
        value={provinceId ? String(provinceId) : ''}
        onChange={onProvinceChange}
        options={provinceOptions}
        placeholder={provinceState.placeholder}
        emptyText="No province or city found"
        disabled={provinceState.disabled}
        rounded={rounded}
        error={errors?.provinceId}
        errorClassName={errorClassName}
      />

      <AddressDivisionSelect
        label={districtLabel}
        value={districtId ? String(districtId) : ''}
        onChange={onDistrictChange}
        options={districtOptions}
        placeholder={districtState.placeholder}
        emptyText="No district found"
        disabled={districtState.disabled}
        rounded={rounded}
        error={errors?.districtId}
        errorClassName={errorClassName}
      />

      <AddressDivisionSelect
        label={wardLabel}
        value={wardCode}
        onChange={onWardChange}
        options={wardOptions}
        placeholder={wardState.placeholder}
        emptyText="No ward or commune found"
        disabled={wardState.disabled}
        rounded={rounded}
        error={errors?.wardCode}
        errorClassName={errorClassName}
      />
    </div>
  );
}
