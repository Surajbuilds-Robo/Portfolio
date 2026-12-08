import { StatusState } from './StatusState';

export function LoadingState({ title = 'Loading', description = 'Fetching data...' }) {
  return <StatusState type="loading" title={title} description={description} />;
}

export function EmptyState({ title = 'Nothing here yet', description = '', action = null }) {
  return <StatusState type="empty" title={title} description={description} action={action} />;
}

export function ErrorState({ title = 'Something went wrong', description = '', action = null }) {
  return <StatusState type="error" title={title} description={description} action={action} />;
}
