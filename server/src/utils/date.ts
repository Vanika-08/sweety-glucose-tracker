export const getTodayDate = (): string => {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export const isValidDate = (value: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
};

export const toDatabaseDate = (value: string): Date => {
  return new Date(`${value}T00:00:00.000Z`);
};

export const getMonthStart = (value: string): string => {
  return `${value.slice(0, 7)}-01`;
};

export const getPreviousMonthRange = (value: string) => {
  const date = toDatabaseDate(value);

  const startDate = new Date(date);
  startDate.setUTCDate(1);
  startDate.setUTCMonth(startDate.getUTCMonth() - 1);

  const endDate = new Date(date);
  endDate.setUTCDate(0);

  return {
    startDate: startDate.toISOString().slice(0, 10),
    endDate: endDate.toISOString().slice(0, 10),
  };
};