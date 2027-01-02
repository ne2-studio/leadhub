import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Skeleton } from '@ne2-studio/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@ne2-studio/ui/table';

interface DataTableProps {
  columns: { label: string; className?: string; hidden?: boolean }[];
  isLoading?: boolean;
  emptyMessage: string;
  /** Las filas; si no hay ninguna, se enseña la carga o el vacío. */
  children: ReactNode[];
}

/** Tabla a sangre dentro de una Card: cabecera, filas, carga y vacío. Si no cabe, se desplaza ella y no la página. */
export function DataTable({ columns, isLoading = false, emptyMessage, children }: DataTableProps) {
  return (
    <Table className="[&_td:first-child]:pl-4 [&_td:last-child]:pr-4 [&_th:first-child]:pl-4 [&_th:last-child]:pr-4">
      <TableHeader>
        <TableRow>
          {columns.map(({ label, className = '', hidden }) => (
            <TableHead key={label} className={`text-muted-foreground ${className}`}>
              {hidden ? <span className="sr-only">{label}</span> : label}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {children}
        {children.length === 0 && isLoading &&
          [0, 1, 2].map((row) => (
            <TableRow key={row}>
              <TableCell colSpan={columns.length}>
                <Skeleton className="h-5 w-full" />
              </TableCell>
            </TableRow>
          ))}
        {children.length === 0 && !isLoading && (
          <TableRow>
            <TableCell colSpan={columns.length} className="p-12 text-center whitespace-normal text-muted-foreground">
              {emptyMessage}
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}

/** Fila que se abre con un clic en cualquier punto. Necesita dentro un `RowLink` al mismo sitio para el teclado. */
export function LinkedRow({ to, children }: { to: string; children: ReactNode }) {
  const navigate = useNavigate();
  return (
    <TableRow className="cursor-pointer" onClick={() => navigate(to)}>
      {children}
    </TableRow>
  );
}

export function RowLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      onClick={(event) => event.stopPropagation()}
      className="rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      {children}
    </Link>
  );
}
