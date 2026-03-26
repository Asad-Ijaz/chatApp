import { useSearchParams, useRouter, usePathname } from "next/navigation";

interface QueryObject {
    [key: string]: string;
}

interface NavigationItem {
    type: string;
    [key: string]: any;
}

export const useQueryParams = () => {
    const searchParams = useSearchParams();
    const router = useRouter();
    const pathname = usePathname();

    const handleUpdateQueryParam = (obj: QueryObject) => {
        if (typeof obj === "object" && !Array.isArray(obj)) {
            const params = new URLSearchParams(searchParams?.toString() || "");
            for (const key in obj) {
                if (obj[key]) {
                    params.set(key, obj[key]);
                }
            }
            router.push(`${pathname}?${params.toString()}`);
        } else {
            alert("you can pass only object in update params");
        }
    };

    const handleDeleteParams = (arr: string[]) => {
        if (Array.isArray(arr)) {
            const params = new URLSearchParams(searchParams?.toString() || "");
            arr.forEach((x) => params.delete(x));
            router.push(`${pathname}?${params.toString()}`);
        } else {
            alert("array of params required to delete.");
        }
    };

    const matchQuery = (navigation_: NavigationItem[], query: string) => {
        return query && navigation_.findIndex((n) => n.type === query) >= 0;
    };

    return {
        params: searchParams,
        updateParams: handleUpdateQueryParam,
        matchQuery: matchQuery,
        deleteParams: handleDeleteParams,
    };
};

import { useState, useEffect } from "react";

interface WindowSize {
    width: number;
    height: number;
}

export const useWindowResize = (): WindowSize => {
    const [windowSize, setWindowSize] = useState<WindowSize>({
        width: typeof window !== 'undefined' ? window.innerWidth : 1280,
        height: typeof window !== 'undefined' ? window.innerHeight : 720,
    });

    useEffect(() => {
        // Only run on client side
        if (typeof window === 'undefined') return;

        const handleResize = () => {
            setWindowSize({
                width: window.innerWidth,
                height: window.innerHeight,
            });
        };

        // Set initial size
        handleResize();

        // Add event listener for window resize
        window.addEventListener("resize", handleResize);

        // Clean up the event listener on component unmount
        return () => {
            window.removeEventListener("resize", handleResize);
        };
    }, []);

    return windowSize;
};
