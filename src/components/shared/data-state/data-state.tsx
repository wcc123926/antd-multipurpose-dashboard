import {
  Button,
  Empty,
  Result,
  Spin,
  Typography,
  Flex,
  Alert,
} from 'antd';
import {
  ReloadOutlined,
  WarningOutlined,
  InboxOutlined,
} from '@ant-design/icons';

const { Text, Title } = Typography;

type DataStateType = 'loading' | 'empty' | 'error' | 'success';

interface DataStateProps {
  state: DataStateType;
  loadingText?: string;
  emptyText?: string;
  emptyDescription?: React.ReactNode;
  errorTitle?: string;
  errorDescription?: React.ReactNode;
  onRetry?: () => void;
  children?: React.ReactNode;
}

export const DataState = ({
  state,
  loadingText = '加载中...',
  emptyText = '暂无数据',
  emptyDescription = '当前筛选条件下没有找到相关数据，请尝试调整筛选条件',
  errorTitle = '加载失败',
  errorDescription = '数据加载过程中出现问题，请稍后重试',
  onRetry,
  children,
}: DataStateProps) => {
  if (state === 'loading') {
    return (
      <Flex
        vertical
        align="center"
        justify="center"
        style={{ minHeight: 200, padding: '40px 20px' }}
      >
        <Spin size="large" />
        <Text type="secondary" style={{ marginTop: 16 }}>
          {loadingText}
        </Text>
      </Flex>
    );
  }

  if (state === 'error') {
    return (
      <Flex
        vertical
        align="center"
        justify="center"
        style={{ minHeight: 200, padding: '40px 20px' }}
      >
        <Alert
          message={errorTitle}
          description={
            <Flex vertical gap="middle" align="center">
              <Text type="secondary">{errorDescription}</Text>
              {onRetry && (
                <Button
                  type="primary"
                  icon={<ReloadOutlined />}
                  onClick={onRetry}
                >
                  重新加载
                </Button>
              )}
            </Flex>
          }
          type="error"
          showIcon
          style={{ width: '100%', maxWidth: 400 }}
        />
      </Flex>
    );
  }

  if (state === 'empty') {
    return (
      <Flex
        vertical
        align="center"
        justify="center"
        style={{ minHeight: 200, padding: '40px 20px' }}
      >
        <Empty
          image={<InboxOutlined style={{ fontSize: 48, color: '#d9d9d9' }} />}
          description={
            <Flex vertical gap="small" align="center">
              <Text strong>{emptyText}</Text>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {emptyDescription}
              </Text>
            </Flex>
          }
        >
          {onRetry && (
            <Button icon={<ReloadOutlined />} onClick={onRetry}>
              刷新数据
            </Button>
          )}
        </Empty>
      </Flex>
    );
  }

  return <>{children}</>;
};

interface StatsCardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: 'increase' | 'decrease' | 'neutral';
  prefix?: string;
  suffix?: string;
  description?: string;
  icon?: React.ReactNode;
  loading?: boolean;
  onClick?: () => void;
}

export const StatsCard = ({
  title,
  value,
  change,
  changeType = 'neutral',
  prefix,
  suffix,
  description,
  icon,
  loading,
  onClick,
}: StatsCardProps) => {
  const getChangeColor = () => {
    switch (changeType) {
      case 'increase':
        return '#52c41a';
      case 'decrease':
        return '#ff4d4f';
      default:
        return '#8c8c8c';
    }
  };

  if (loading) {
    return (
      <Flex
        vertical
        gap="middle"
        style={{ padding: '16px 24px', cursor: onClick ? 'pointer' : 'default' }}
        onClick={onClick}
      >
        <Flex justify="space-between" align="center">
          <Spin size="small" />
          {icon && <span style={{ opacity: 0.3 }}>{icon}</span>}
        </Flex>
        <Spin size="large" />
        <Spin size="small" />
      </Flex>
    );
  }

  return (
    <Flex
      vertical
      gap="small"
      style={{ padding: '16px 24px', cursor: onClick ? 'pointer' : 'default' }}
      onClick={onClick}
    >
      <Flex justify="space-between" align="center">
        <Text type="secondary" style={{ fontSize: 12 }}>
          {title}
        </Text>
        {icon && <span style={{ color: '#1890ff' }}>{icon}</span>}
      </Flex>
      <Title
        level={3}
        style={{ margin: 0, fontWeight: 600 }}
      >
        {prefix && <Text type="secondary" style={{ fontSize: 16 }}>{prefix}</Text>}
        {value}
        {suffix && <Text type="secondary" style={{ fontSize: 16 }}>{suffix}</Text>}
      </Title>
      <Flex gap="small" align="center">
        {change && (
          <Text style={{ color: getChangeColor(), fontSize: 12 }}>
            {changeType === 'increase' ? '↑' : changeType === 'decrease' ? '↓' : ''}
            {change}
          </Text>
        )}
        {description && (
          <Text type="secondary" style={{ fontSize: 12 }}>
            {description}
          </Text>
        )}
      </Flex>
    </Flex>
  );
};
