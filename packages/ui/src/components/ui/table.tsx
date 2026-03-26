import { cn } from "../../lib/utils";
import * as React from "react";
import { Typography } from "../shared/typography";

// Define interfaces for custom props
interface TableProps extends React.HTMLAttributes<HTMLTableElement> {
  containerClass?: string;
  innerContainerClass?: string;
  children?: React.ReactNode;
}

interface TableHeaderProps
  extends React.HTMLAttributes<HTMLTableSectionElement> {
  children?: React.ReactNode;
}

interface TableBodyProps extends React.HTMLAttributes<HTMLTableSectionElement> {
  children?: React.ReactNode;
}

interface TableFooterProps
  extends React.HTMLAttributes<HTMLTableSectionElement> {
  children?: React.ReactNode;
}

interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  children?: React.ReactNode;
}

interface TableHeadProps extends React.ThHTMLAttributes<HTMLTableCellElement> {
  headTitle?: string;
  isSticky?: boolean;
  children?: React.ReactNode;
}

interface TableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  children?: React.ReactNode;
  mobileTextAlign?: "left" | "right" | "center";
}

interface TableCaptionProps
  extends React.HTMLAttributes<HTMLTableCaptionElement> {
  children?: React.ReactNode;
}

const useIsMobile = () => {
  const [isMobile, setIsMobile] = React.useState(false);
  const [isShadow, setShadow] = React.useState<boolean | null>(null);
  const [isMounted, setIsMounted] = React.useState(false);
  
  React.useEffect(() => {
    setIsMounted(true);
    const wrapperDiv = document.getElementById("companyTable");
    const handleResize = () => {
      setIsMobile(window.innerWidth < 640);
      if (
        wrapperDiv?.scrollWidth &&
        wrapperDiv?.clientWidth &&
        wrapperDiv?.scrollWidth > wrapperDiv?.clientWidth
      ) {
        setShadow(true);
      } else {
        setShadow(false);
      }
    };
    handleResize(); // Initial check
    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // During SSR and initial render, always return false to ensure consistent structure
  return { isMobile: isMounted ? isMobile : false, isShadow };
};

const Table = React.forwardRef<HTMLTableElement, TableProps>(
  (
    { containerClass, innerContainerClass, className, children, ...props },
    ref
  ) => {
    const { isMobile, isShadow } = useIsMobile();

    return (
      <div
        className={`font-Jakarta overflow-hidden rounded-[16px] ${containerClass}`}
      >
        <div
          id="companyTable"
          className={`overflow-auto custom-scroll max-w-full ${innerContainerClass}`}
        >
          {isMobile ? (
            <div className="flex flex-col gap-4">{children}</div>
          ) : (
            <table
              ref={ref}
              className={cn("w-full border-collapse text-sm", className)}
              {...props}
            >
              {children}
            </table>
          )}
        </div>
      </div>
    );
  }
);

const TableHeader = React.forwardRef<HTMLTableSectionElement, TableHeaderProps>(
  ({ className, ...props }, ref) => {
    const { isMobile, isShadow } = useIsMobile();
    return isMobile ? null : (
      <thead
        ref={ref}
        className={cn(
          "[&_tr]:border-b text-sm bg-white text-[#7b7b7b] font-medium [&>tr:hover]:!bg-white [&>tr]:!cursor-default",
          className
        )}
        {...props}
      />
    );
  }
);
TableHeader.displayName = "TableHeader";

const TableBody = React.forwardRef<HTMLTableSectionElement, TableBodyProps>(
  ({ className, children, ...props }, ref) => {
    const { isMobile, isShadow } = useIsMobile();

    return isMobile ? (
      <div
        className={cn("flex flex-col gap-4 sm:hidden", className)}
        {...props}
      >
        {children}
      </div>
    ) : (
      <tbody
        ref={ref}
        className={cn(
          "[&>tr:nth-child(even)>td:last-child:not([class*='bg-accent4'])]:!bg-[#FBFBFB] [&>tr:nth-child(even)]:bg-[#FBFBFB] [&>tr:nth-child(odd)]:bg-white sm:bg-white [&>tr:hover]:!bg-gray-50 [&>tr:hover>td[class*='bg-accent4']]:!bg-accent4 [&>tr]:transition-colors [&>tr]:cursor-pointer",
          className
        )}
        {...props}
      >
        {children}
      </tbody>
    );
  }
);
TableBody.displayName = "TableBody";

const TableFooter = React.forwardRef<HTMLTableSectionElement, TableFooterProps>(
  ({ className, ...props }, ref) => {
    const { isMobile, isShadow } = useIsMobile();
    return isMobile ? null : (
      <tfoot
        ref={ref}
        className={cn(
          "border-t bg-muted/50 font-medium [&>tr]:last:border-b-0",
          className
        )}
        {...props}
      />
    );
  }
);
TableFooter.displayName = "TableFooter";

const TableRow = React.forwardRef<HTMLTableRowElement, TableRowProps>(
  ({ className, children, ...props }, ref) => {
    const { isMobile, isShadow } = useIsMobile();

    return isMobile ? (
      <div
        className={cn(
          "p-4 rounded-[14px] border bg-white border-borderStroke flex flex-col gap-2 transition-all duration-200 cursor-pointer hover:bg-gray-50 hover:shadow-md hover:border-gray-300",
          className
        )}
        {...props}
      >
        {children}
      </div>
    ) : (
      <tr
        ref={ref}
        className={cn(
          `rounded-[14px] transition-colors hover:!bg-gray-50 data-[state=selected]:bg-muted border-b last:border-b-0 border-gray-200`,
          isShadow &&
            "[&_td:last-child]:before:z-[1] [&_td:last-child]:before:absolute [&_td:last-child]:before:shadow-[-6px_0_8px_rgba(0,0,0,0.1)] [&_td:last-child]:before:w-[10px] [&_td:last-child]:before:left-0 [&_td:last-child]:before:top-0 [&_td:last-child]:before:h-full [&_td:last-child]:before:content-['']  [&_th:last-child]:before:z-[1] [&_th:last-child]:before:absolute [&_th:last-child]:before:shadow-[-6px_0_8px_rgba(0,0,0,0.1)] [&_th:last-child]:before:w-[10px] [&_th:last-child]:before:left-0 [&_th:last-child]:before:top-0 [&_th:last-child]:before:h-full [&_th:last-child]:before:content-['']",
          className
        )}
        {...props}
      >
        {children}
      </tr>
    );
  }
);
TableRow.displayName = "TableRow";

const TableHead = React.forwardRef<HTMLTableCellElement, TableHeadProps>(
  ({ className, isSticky, ...props }, ref) => {
    const { isMobile, isShadow } = useIsMobile();
    return isMobile ? null : (
      <th
        ref={ref}
        className={cn(
          "px-4 py-3 text-left text-base align-middle font-semibold text-[#999999] whitespace-nowrap border-b border-gray-200",
          isSticky &&
            "sticky right-0 !text-center top-0 bg-white shadow-[4px_0_8px_rgba(0,0,0,0.1)] z-[1]",
          className
        )}
        {...props}
      />
    );
  }
);
TableHead.displayName = "TableHead";

const TableCell = React.forwardRef<
  HTMLTableCellElement,
  TableCellProps & { headTitle?: string; isSticky?: boolean }
>(
  (
    {
      className,
      children,
      headTitle,
      isSticky,
      mobileTextAlign = "right",
      ...props
    },
    ref
  ) => {
    const { isMobile, isShadow } = useIsMobile();

    // Map mobileTextAlign prop to Tailwind classes
    const textAlignClass =
      {
        left: "text-left",
        right: "text-right",
        center: "text-center",
      }[mobileTextAlign] || "text-right";

    return isMobile ? (
      <div
        className={cn(
          "flex text-sm gap-2 justify-between items-center",
          textAlignClass,
          className
        )}
        {...props}
      >
        {headTitle && (
          <Typography
            variant="TRegular16"
            color="darkGray"
            className="text-left"
          >
            {headTitle}
          </Typography>
        )}
        <>{children}</>
      </div>
    ) : (
      <td
        ref={ref}
        className={cn(
          "px-4 py-3 relative text-sm align-middle whitespace-nowrap",
          isSticky && "sticky z-[2] bg-inherit right-0",
          className
        )}
        {...props}
      >
        {children}
      </td>
    );
  }
);
TableCell.displayName = "TableCell";

const TableCaption = React.forwardRef<
  HTMLTableCaptionElement,
  TableCaptionProps
>(({ className, ...props }, ref) => (
  <caption
    ref={ref}
    className={cn("mt-4 text-sm text-muted-foreground", className)}
    {...props}
  />
));
TableCaption.displayName = "TableCaption";

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
};
