import { MLPArrowBottomIcon, MLPBellIcon, MLPUserIcon } from "./icons";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";

const NotificationProfileButtons = ({
  onSignOut,
  onManageSubscription,
  onProfileClick,
  hasSubscription,
  hideProfile,
  renderTourButton,
}: {
  onSignOut?: () => void;
  onManageSubscription?: () => void;
  onProfileClick?: () => void;
  hasSubscription?: boolean;
  hideProfile?: boolean;
  renderTourButton?: React.ReactNode;
}) => {
  const notifications = [
    {
      title: "New Question Posted",
      description: "Dr. Smith posted a new question about oncology treatment",
      time: "2 minutes ago",
    },
    {
      title: "Test Results Available",
      description: "Your latest exam results are now available",
      time: "1 hour ago",
    },
    {
      title: "System Update",
      description: "New features have been added to the platform",
      time: "3 hours ago",
    },
  ];
  const renderNotifications = notifications.map((notification) => (
    <DropdownMenuItem
      className="flex flex-col items-start !gap-[4px] max-w-full"
      key={notification?.title}
    >
      <p className="font-semibold text-sm w-full truncate">
        {notification?.title}
      </p>
      <p className="text-xs text-gray-500 w-full line-clamp-2 truncate max-w-[220px] sm:max-w-[260px]">
        {notification?.description}
      </p>
      <p className="text-xs text-gray-400 w-full truncate">
        {notification?.time}
      </p>
    </DropdownMenuItem>
  ));
  return (
    <div className="flex items-center gap-[5px] relative z-40 ">
      {/* Tour Button */}
      {/* {renderTourButton && <div className="mr-2">{renderTourButton}</div>} */}
      {/* Notification Dropdown */}
      {/* <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="icon" className="!min-w-0">
            <MLPBellIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="max-w-[260px] sm:max-w-[300px] font-ttCommons">
          <DropdownMenuLabel className="text-lg ">
            Notifications
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {renderNotifications}

          <DropdownMenuSeparator />
          <DropdownMenuItem className="text-center justify-center">
            View All Notifications
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu> */}

      {/* Profile Dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <div className="flex items-center gap-[14px] cursor-pointer">
            <Button size="icon" className="!min-w-0">
              <MLPUserIcon color="#fff" />
            </Button>
            <MLPArrowBottomIcon />
          </div>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-40 font-ttCommons">
          <DropdownMenuLabel>My Account</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {!hideProfile && (
            <DropdownMenuItem
              onClick={onProfileClick ? onProfileClick : undefined}
            >
              Profile
            </DropdownMenuItem>
          )}
          {/* Show Manage Subscription only when explicitly allowed by caller */}
          {hasSubscription && (
            <DropdownMenuItem
              onClick={onManageSubscription ? onManageSubscription : undefined}
            >
              Manage Subscription
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={onSignOut}
            className="text-red-500   font-medium     "
          >
            {"Sign Out"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export default NotificationProfileButtons;
