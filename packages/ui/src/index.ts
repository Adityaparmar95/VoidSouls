export { cn } from "./lib/utils";
export {
  mindspaceColors,
  moodDescriptors,
  contextTags,
  type MoodDescriptor,
  type ContextTag,
} from "./lib/theme";

// Components (shadcn/ui primitives)
export { Button } from "./components/ui/button";
export { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./components/ui/card";
export { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "./components/ui/dialog";
export { ScrollArea } from "./components/ui/scroll-area";
export { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue, SelectSeparator } from "./components/ui/select";
export { Switch } from "./components/ui/switch";
export { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";
export { ToastProvider as Toaster, ToastViewport, Toast, ToastAction, ToastClose, ToastTitle, ToastDescription } from "./components/ui/toaster";
export { toast } from "./components/ui/use-toast";
export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./components/ui/tooltip";
export { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger, DropdownMenuCheckboxItem, DropdownMenuGroup } from "./components/ui/dropdown-menu";

// MindSpace-specific components
export { MoodCheckIn } from "./components/mindspace/MoodCheckIn";
export { MoodDescriptorChip } from "./components/mindspace/MoodDescriptorChip";
export { ContextTagChip } from "./components/mindspace/ContextTagChip";
export { CircleCard } from "./components/mindspace/CircleCard";
export { GrowthTimeline } from "./components/mindspace/GrowthTimeline";
export { CrisisBanner } from "./components/mindspace/CrisisBanner";
export { GentleDigest } from "./components/mindspace/GentleDigest";
export { BuddyCard } from "./components/mindspace/BuddyCard";
export { EventCard } from "./components/mindspace/EventCard";
export { ConsentToggle } from "./components/mindspace/ConsentToggle";
