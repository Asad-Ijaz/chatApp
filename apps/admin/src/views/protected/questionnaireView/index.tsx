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
import React from "react";
import { Search } from "lucide-react";
import { TablePagination } from "../../../components/shared/tablePagination";
import { useQueryParams } from "../../../lib/hooks/helperHooks";
import SearchFilter from "../../../components/shared/searchFilter";
import DashboardNavbarV1 from "@/components/shared/dashboardLayout/dashboardNavbarV1";
import DashboardNavbarV2 from "@/components/shared/dashboardLayout/dashboardNavabarV2";
import { MLPRandomIcon } from "@/components/shared/icons";
import { adminDashboardLinks } from "@/components/shared/dashboardLayout/dashboardLinks";
import { signoutHandler } from "../../../components/shared/signoutHandler";

const QuestionnaireView = () => {
  const { params } = useQueryParams();
  const currentPage = Number(params?.get("page") || 1);

  // Sample data - replace with your actual data
  const allData = [
    {
      id: 1,
      name: "John Doe",
      email: "john.doe@example.com",
      phone: "555-0101",
      address: "123 Main St",
      city: "New York",
      state: "NY",
      zip: "10001",
      country: "USA",
    },
    {
      id: 2,
      name: "Jane Smith",
      email: "jane.smith@example.com",
      phone: "555-0102",
      address: "456 Oak Ave",
      city: "Los Angeles",
      state: "CA",
      zip: "90001",
      country: "USA",
    },
    {
      id: 3,
      name: "Robert Johnson",
      email: "robert.j@example.com",
      phone: "555-0103",
      address: "789 Pine Rd",
      city: "Chicago",
      state: "IL",
      zip: "60007",
      country: "USA",
    },
    {
      id: 4,
      name: "Emily Davis",
      email: "emily.d@example.com",
      phone: "555-0104",
      address: "321 Elm St",
      city: "Houston",
      state: "TX",
      zip: "77001",
      country: "USA",
    },
    {
      id: 5,
      name: "Michael Wilson",
      email: "michael.w@example.com",
      phone: "555-0105",
      address: "654 Maple Dr",
      city: "Phoenix",
      state: "AZ",
      zip: "85001",
      country: "USA",
    },
    {
      id: 6,
      name: "Sarah Brown",
      email: "sarah.b@example.com",
      phone: "555-0106",
      address: "987 Cedar Ln",
      city: "Philadelphia",
      state: "PA",
      zip: "19019",
      country: "USA",
    },
    {
      id: 7,
      name: "David Miller",
      email: "david.m@example.com",
      phone: "555-0107",
      address: "147 Birch Blvd",
      city: "San Antonio",
      state: "TX",
      zip: "78201",
      country: "USA",
    },
    {
      id: 8,
      name: "Lisa Anderson",
      email: "lisa.a@example.com",
      phone: "555-0108",
      address: "258 Spruce Way",
      city: "San Diego",
      state: "CA",
      zip: "92101",
      country: "USA",
    },
    {
      id: 9,
      name: "James Taylor",
      email: "james.t@example.com",
      phone: "555-0109",
      address: "369 Willow Ct",
      city: "Dallas",
      state: "TX",
      zip: "75201",
      country: "USA",
    },
    {
      id: 10,
      name: "Patricia Moore",
      email: "patricia.m@example.com",
      phone: "555-0110",
      address: "741 Ash Ave",
      city: "San Jose",
      state: "CA",
      zip: "95101",
      country: "USA",
    },
    {
      id: 11,
      name: "Christopher Lee",
      email: "chris.l@example.com",
      phone: "555-0111",
      address: "852 Fir St",
      city: "Austin",
      state: "TX",
      zip: "73301",
      country: "USA",
    },
    {
      id: 12,
      name: "Jennifer White",
      email: "jennifer.w@example.com",
      phone: "555-0112",
      address: "963 Poplar Rd",
      city: "Jacksonville",
      state: "FL",
      zip: "32099",
      country: "USA",
    },
    {
      id: 13,
      name: "Daniel Harris",
      email: "daniel.h@example.com",
      phone: "555-0113",
      address: "159 Redwood Ln",
      city: "Fort Worth",
      state: "TX",
      zip: "76101",
      country: "USA",
    },
    {
      id: 14,
      name: "Michelle Martin",
      email: "michelle.m@example.com",
      phone: "555-0114",
      address: "357 Cypress Dr",
      city: "Columbus",
      state: "OH",
      zip: "43004",
      country: "USA",
    },
    {
      id: 15,
      name: "Matthew Thomas",
      email: "matthew.t@example.com",
      phone: "555-0115",
      address: "468 Sequoia Pl",
      city: "Charlotte",
      state: "NC",
      zip: "28201",
      country: "USA",
    },
    {
      id: 16,
      name: "Amanda Jackson",
      email: "amanda.j@example.com",
      phone: "555-0116",
      address: "579 Magnolia Ter",
      city: "San Francisco",
      state: "CA",
      zip: "94102",
      country: "USA",
    },
    {
      id: 17,
      name: "Andrew Thompson",
      email: "andrew.t@example.com",
      phone: "555-0117",
      address: "680 Hickory Cir",
      city: "Indianapolis",
      state: "IN",
      zip: "46201",
      country: "USA",
    },
    {
      id: 18,
      name: "Jessica Garcia",
      email: "jessica.g@example.com",
      phone: "555-0118",
      address: "791 Walnut Way",
      city: "Seattle",
      state: "WA",
      zip: "98101",
      country: "USA",
    },
    {
      id: 19,
      name: "Joshua Martinez",
      email: "joshua.m@example.com",
      phone: "555-0119",
      address: "802 Chestnut Ave",
      city: "Denver",
      state: "CO",
      zip: "80201",
      country: "USA",
    },
    {
      id: 20,
      name: "Ashley Rodriguez",
      email: "ashley.r@example.com",
      phone: "555-0120",
      address: "913 Beech Rd",
      city: "Washington",
      state: "DC",
      zip: "20001",
      country: "USA",
    },
  ];

  const itemsPerPage = 5;
  const totalPages = Math.ceil(allData.length / itemsPerPage);
  const buttonChild = (
    <>
      <MLPRandomIcon className="" color="white" />
      <span className="text-white mt-1"> Random</span>
    </>
  );
  return (
    <>
      <DashboardNavbarV2
        title="Questions"
        onSearch={() => {}}
        searchPlaceholder="Search"
        buttonChild={buttonChild}
        onButtonClick={() => {}}
        filters={{ sortBy: "" }}
        setFilters={() => {}}
        sideBarLinks={adminDashboardLinks()}
        onSignOut={signoutHandler().handleSignOut}
        hideProfile={true}
      />

      <div className="h-[300px] min-w-full  max-w-[calc(100vw-300px)]  2xl:px-[50px] md:px-[30px] px-4 overflow-y-auto my-10 ">
        <Table containerClass="min-w-full">
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Address</TableHead>
              <TableHead>City</TableHead>
              <TableHead>State</TableHead>
              <TableHead>Zip</TableHead>
              <TableHead>Country</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {allData?.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">{item.name}</TableCell>
                <TableCell>{item.email}</TableCell>
                <TableCell>{item.phone}</TableCell>
                <TableCell>{item.address}</TableCell>
                <TableCell>{item.city}</TableCell>
                <TableCell>{item.state}</TableCell>
                <TableCell>{item.zip}</TableCell>
                <TableCell>{item.country}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {/* Pagination */}
      <div className="flex sm:justify-end justify-center 2xl:px-[50px] px-[30px]">
        <TablePagination totalPages={totalPages} paginationItemClass="" />
      </div>
    </>
  );
};

export default QuestionnaireView;
