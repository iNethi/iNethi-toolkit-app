import { cn } from '@/lib/utils';
import { View, type ViewInstance } from 'react-native';

function Skeleton({
  className,
  ...props
}: React.ComponentProps<typeof View> & React.RefAttributes<ViewInstance>) {
  return <View className={cn('animate-pulse rounded-md bg-muted', className)} {...props} />;
}

export { Skeleton };
