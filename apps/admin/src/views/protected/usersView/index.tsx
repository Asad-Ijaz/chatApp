"use client";
import { Input } from "@repo/ui/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@repo/ui/components/ui/table";
import React, { useState } from "react";
import { Search } from "lucide-react";
import { TablePagination } from "../../../components/shared/tablePagination";
import { useQueryParams } from "../../../lib/hooks/helperHooks";
import SearchFilter from "../../../components/shared/searchFilter";
import DashboardNavbarV2 from "@/components/shared/dashboardLayout/dashboardNavabarV2";
import { MLPRandomIcon } from "@/components/shared/icons";
import { Typography } from "@/components/shared/typography";
import { TableSkelton } from "../../../components/shared/tableSkeleton";
import { formatDate } from "@repo/ui/lib/helperFunction";
import { useUsers } from "../../../lib/hooks/userHook";
import { adminDashboardLinks } from "@/components/shared/dashboardLayout/dashboardLinks";
import { signoutHandler } from "../../../components/shared/signoutHandler";

const UsersView = () => {
  const { params, updateParams } = useQueryParams();

  const currentPage = Number(params?.get("page") || 1);
  const searchValue = params?.get("queryText") || "";
  const sortBy = params?.get("sortBy") || "desc";
  const [filters, setFilters] = useState<{ sortBy: string }>({ sortBy });
  const { users, isLoading, pagination } = useUsers({
    page: currentPage,
    limit: 10,
    search: searchValue,
    sortBy: sortBy,
  });
  const [currentSearchValue, setCurrentSearchValue] = useState(searchValue);

  const buttonChild = (
    <>
      <MLPRandomIcon className="" color="white" />
      <span className="text-white mt-1"> Random</span>
    </>
  );

  return (
    <>
      <DashboardNavbarV2
        title="Users"
        onSearch={(value: string) => {
          // Search is handled by SharedInput updating URL params
        }}
        searchPlaceholder="Search"
        filters={filters}
        setFilters={(newFiltersOrUpdater) => {
          setFilters((prevFilters) => {
            const newFilters =
              typeof newFiltersOrUpdater === "function"
                ? newFiltersOrUpdater(prevFilters)
                : newFiltersOrUpdater;
            updateParams({ sortBy: newFilters.sortBy });
            return newFilters;
          });
        }}
        // buttonChild={buttonChild}
        // onButtonClick={() => {
        //   console.log("Random button clicked!");
        // }}
        sideBarLinks={adminDashboardLinks()}
        onSignOut={signoutHandler().handleSignOut}
        isLoading={isLoading}
        currentSearchValue={currentSearchValue}
        hideProfile={true}
      />
      <div className="  max-w-[calc(100vw-300px)] min-w-full w-full 2xl:px-[50px] md:px-[30px] px-4">
        <Table
          containerClass="!min-w-full   mt-5"
          innerContainerClass="max-h-[600px]"
        >
          <TableHeader className="sticky top-0 z-20 bg-black">
            <TableRow className="">
              <TableHead className="bg-black hover:!bg-black !text-white">
                Full Name
              </TableHead>
              <TableHead className="bg-black hover:!bg-black !text-white">
                Email
              </TableHead>
              <TableHead className="bg-black hover:!bg-black !text-white">
                Institution
              </TableHead>
              <TableHead className="bg-black hover:!bg-black !text-white">
                Subscription Plan
              </TableHead>
              <TableHead className="bg-black hover:!bg-black !text-white sm:pl-8">
                Account Type
              </TableHead>

              <TableHead
                isSticky
                className="text-center bg-black hover:!bg-black !text-white sticky top-0 right-0 z-30"
              >
                Joined On
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableSkelton rowsNumber={5} columnNumber={6} />
            ) : users?.length === 0 ? (
              <TableRow key="no-users">
                <TableCell colSpan={6} className="text-center">
                  <Typography className="text-gray-500">
                    No users found
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              users.map((item: any) => (
                <TableRow
                  key={item?._id}
                  className="cursor-pointer hover:bg-gray-50 transition-colors"
                >
                  <TableCell className="" mobileTextAlign="left">
                    <div className="flex flex-col">
                      <Typography
                        variant="TSemibold16"
                        className="text-black mr-auto flex sm:hidden  !text-left  "
                      >
                        Full Name :
                      </Typography>
                      <div
                        title={item?.fullName}
                        className=" break-words whitespace-normal line-clamp-2"
                      >
                        {item?.fullName}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="" mobileTextAlign="left">
                    <div className="flex flex-col">
                      <Typography
                        variant="TSemibold16"
                        className="text-black mr-auto flex sm:hidden  !text-left  "
                      >
                        Email :
                      </Typography>
                      <div
                        title={item?.email}
                        className="sm:min-w-[250px] sm:max-w-[300px] break-words whitespace-normal line-clamp-2"
                      >
                        {item?.email}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="" mobileTextAlign="left">
                    <div className="flex flex-col">
                      <Typography
                        variant="TSemibold16"
                        className="text-black mr-auto flex sm:hidden  !text-left  "
                      >
                          Institution :
                      </Typography>
                      <div
                        title={item?.institution}
                        className={`min-w-max   break-words whitespace-normal line-clamp-2 ${!item?.institution ? "sm:text-center" : ""}`}
                      >
                        {item?.institution ? item?.institution : "-"}
                      </div>
                    </div>
                  </TableCell>
                  {/* <TableCell className="" mobileTextAlign="left">
                    <div className="flex flex-col">
                      <Typography
                        variant="TSemibold16"
                        className="text-black mr-auto flex sm:hidden  !text-left  "
                      >
                        Institution :
                      </Typography>
                      <div
                        title={item?.institution}
                        className="sm:min-w-[250px] sm:max-w-[300px] break-words whitespace-normal line-clamp-3"
                      >
                        {item?.institution || "-"}
                      </div>
                    </div>
                  </TableCell> */}
                  <TableCell className="" mobileTextAlign="left">
                    <div className="flex flex-col">
                      <Typography
                        variant="TSemibold16"
                        className="text-black mr-auto flex sm:hidden  !text-left  "
                      >
                        Subscription Plan :
                      </Typography>
                      <div
                        title={item?.subscriptionPlan}
                        className={`min-w-max   break-words whitespace-normal line-clamp-2 ${!item?.subscriptionPlan ? "sm:text-center" : ""}`}
                      >
                        {item?.subscriptionPlan ? item?.subscriptionPlan : "-"}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="sm:pl-8" mobileTextAlign="left">
                    <div className="flex flex-col">
                      <Typography
                        variant="TSemibold16"
                        className="text-black mr-auto flex sm:hidden  !text-left  "
                      >
                        Account Type :
                      </Typography>
                      <div className="sm:min-w-[150px] sm:max-w-[300px]">
                        <span
                          title={item?.userAccountType}
                          className={`inline-block px-3 py-1 rounded-full text-sm font-medium capitalize ${
                            item?.userAccountType?.toLowerCase() === "primary"
                              ? "bg-primary text-black"
                              : item?.userAccountType?.toLowerCase() ===
                                  "social"
                                ? "bg-blue-100 text-gray-800"
                                : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {item?.userAccountType}
                        </span>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell
                    isSticky
                    className="text-center align-middle"
                    mobileTextAlign="left"
                  >
                    <div className="flex flex-col">
                      <Typography
                        variant="TSemibold16"
                        className="text-black mr-auto flex sm:hidden  !text-left  "
                      >
                        Joined On :
                      </Typography>
                      <div
                        title={formatDate(item?.createdAt)}
                        className="w-full sm:min-w-[150px]  sm:max-w-[300px] break-words whitespace-normal flex items-start gap-2"
                      >
                        <div className="flex-1 line-clamp-2">
                          {formatDate(item?.createdAt)}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex sm:justify-end justify-center 2xl:px-[50px] px-[30px]">
        <TablePagination
          totalPages={pagination?.totalPages}
          paginationItemClass=""
        />
      </div>
    </>
  );
};

export default UsersView;
