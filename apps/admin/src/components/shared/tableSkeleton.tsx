import { Skeleton } from "@repo/ui/components/ui/skeleton";
import { TableCell, TableRow } from "@repo/ui/components/ui/table";

interface TableSkeltonProps {
    rowsNumber?: number;
    columnNumber?: number;
    bgColor?: string;
}

export const TableSkelton: React.FC<TableSkeltonProps> = ({ rowsNumber, columnNumber, bgColor }) => {
    const makeRowsNumber = rowsNumber ?? 5;
    const makeColumnNumber = columnNumber ?? 5;
    return new Array(makeRowsNumber).fill("").map((_, index) => {
        const baseColor = bgColor ?? index % 2 ? "#EFEFEF" : "#EFEFEF";
        return (
            <TableRow key={index}>
                {new Array(makeColumnNumber).fill("").map((_, index: number) => {
                    return (
                        <TableCell key={index}>
                            <Skeleton
                                className={`w-full !min-w-[70px] !h-[10px]`}
                                style={{ backgroundColor: baseColor }}
                            />
                        </TableCell>
                    );
                })}
            </TableRow>
        );
    });
};
