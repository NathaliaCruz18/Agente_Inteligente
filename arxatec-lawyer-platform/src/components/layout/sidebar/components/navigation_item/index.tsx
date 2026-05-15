import { ChevronDown } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Badge,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  useAnimatedIcon,
} from "arxatec-ui";
import {
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSub,
  SidebarMenuSubItem,
} from "arxatec-ui/sidebar";
import { cn } from "@/utilities";
import type { NavigationItemData } from "../../types";

interface Props {
  item: NavigationItemData;
  isOpen?: boolean;
  onToggle?: () => void;
}

export const NavigationItem: React.FC<Props> = ({ item, isOpen, onToggle }) => {
  const pathname = useLocation().pathname;
  const navigate = useNavigate();
  const {
    iconRef,
    onMouseEnter: onIconMouseEnter,
    onMouseLeave: onIconMouseLeave,
  } = useAnimatedIcon();
  const {
    iconRef: linkIconRef,
    onMouseEnter: onLinkIconMouseEnter,
    onMouseLeave: onLinkIconMouseLeave,
  } = useAnimatedIcon();
  const {
    iconRef: buttonIconRef,
    onMouseEnter: onButtonIconMouseEnter,
    onMouseLeave: onButtonIconMouseLeave,
  } = useAnimatedIcon();

  const showSoonToast = () => {
    toast.info("Próximamente disponible", {
      description:
        "Actualmente estamos trabajando en esta funcionalidad, pronto estará disponible.",
    });
  };

  if (item.children) {
    return (
      <Collapsible key={item.title} open={isOpen} onOpenChange={onToggle}>
        <SidebarMenuItem>
          <CollapsibleTrigger asChild>
            <SidebarMenuButton
              tooltip={item.title}
              className="group flex items-center gap-2 justify-between"
              onClick={() => navigate(item.children![0].url)}
              onMouseEnter={onIconMouseEnter}
              onMouseLeave={onIconMouseLeave}
            >
              <span className="flex items-center gap-2">
                <item.icon ref={iconRef} size={16} className="size-4" />
                {item.title}
              </span>
              <ChevronDown
                className={cn(
                  "size-4 transition-transform duration-200",
                  isOpen && "rotate-180"
                )}
              />
            </SidebarMenuButton>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <SidebarMenuSub>
              {item.children.map((subItem) => (
                <SidebarMenuSubItem
                  key={subItem.url}
                  className={cn(
                    "flex items-center text-sm gap-2 transition py-1.5 px-3 hover:bg-accent rounded-md w-full",
                    pathname === subItem.url && "bg-accent"
                  )}
                >
                  <Link to={subItem.url} className="flex w-full">
                    {subItem.title}
                  </Link>
                </SidebarMenuSubItem>
              ))}
            </SidebarMenuSub>
          </CollapsibleContent>
        </SidebarMenuItem>
      </Collapsible>
    );
  }

  return (
    <SidebarMenuItem key={item.title}>
      <SidebarMenuButton
        asChild
        tooltip={item.title}
        isActive={pathname.includes(item.url!)}
        className="group"
      >
        {!item.soon ? (
          <Link
            to={item.url!}
            className="group"
            onMouseEnter={onLinkIconMouseEnter}
            onMouseLeave={onLinkIconMouseLeave}
          >
            <item.icon ref={linkIconRef} size={16} className="size-4" />
            <span>{item.title}</span>
            {item.beta && (
              <Tooltip>
                <TooltipTrigger className="ml-auto">
                  <Badge className="ml-auto">Beta</Badge>
                </TooltipTrigger>
                <TooltipContent className="max-w-[250px]">
                  Esta funcionalidad está en versión beta. Puede contener
                  errores o cambios significativos en el futuro.
                </TooltipContent>
              </Tooltip>
            )}
          </Link>
        ) : (
          <button
            onClick={showSoonToast}
            className="group"
            onMouseEnter={onButtonIconMouseEnter}
            onMouseLeave={onButtonIconMouseLeave}
          >
            <item.icon ref={buttonIconRef} size={16} className="size-4" />
            <span>{item.title}</span>
          </button>
        )}
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
};
