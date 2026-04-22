import { Column } from '@ant-design/charts';
import {
  Button,
  CardProps,
  Flex,
  Space,
  Statistic,
  Tag,
  Tooltip,
  Typography,
} from 'antd';
import {
  ArrowUpOutlined,
  ArrowDownOutlined,
  InfoCircleOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { Card, DataState } from '../../../index.ts';

const { Text } = Typography;

export type TaskStatusData = {
  day: string;
  value: number;
  status: 'new' | 'in progress' | 'completed';
};

type ChartProps = {
  data: TaskStatusData[];
  onStatusClick?: (status: string, day: string) => void;
};

const ColumnChart = ({ data, onStatusClick }: ChartProps) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new':
        return '#1890ff';
      case 'in progress':
        return '#faad14';
      case 'completed':
        return '#52c41a';
      default:
        return '#8c8c8c';
    }
  };

  const config = {
    data,
    isStack: true,
    xField: 'day',
    yField: 'value',
    seriesField: 'status',
    color: ({ status }) => getStatusColor(status),
    label: {
      position: 'top',
      offset: 4,
      style: {
        fill: '#262626',
        fontSize: 12,
        fontWeight: 500,
      },
      formatter: (datum: any) => {
        return datum.value > 0 ? datum.value : '';
      },
    },
    interactions: [
      {
        type: 'element-active',
      },
    ],
    columnBackground: {
      style: {
        fill: 'rgba(0,0,0,0.04)',
        radius: [4, 4, 0, 0],
      },
    },
    columnStyle: {
      radius: [4, 4, 0, 0],
    },
    legend: {
      position: 'bottom',
      itemName: {
        style: {
          fontSize: 12,
          fill: '#595959',
        },
        formatter: (text: string) => {
          switch (text) {
            case 'new':
              return '新增任务';
            case 'in progress':
              return '进行中';
            case 'completed':
              return '已完成';
            default:
              return text;
          }
        },
      },
    },
    xAxis: {
      label: {
        style: {
          fontSize: 12,
          fill: '#8c8c8c',
        },
      },
      line: null,
      tickLine: null,
    },
    yAxis: {
      label: {
        style: {
          fontSize: 12,
          fill: '#8c8c8c',
        },
      },
      grid: {
        line: {
          style: {
            stroke: '#f0f0f0',
          },
        },
      },
    },
    tooltip: {
      title: '日期',
      formatter: (datum: any) => {
        let statusText = '';
        switch (datum.status) {
          case 'new':
            statusText = '新增任务';
            break;
          case 'in progress':
            statusText = '进行中';
            break;
          case 'completed':
            statusText = '已完成';
            break;
          default:
            statusText = datum.status;
        }
        return {
          name: statusText,
          value: `${datum.value} 个`,
        };
      },
    },
    onEvent: (chart: any, event: any) => {
      if (event.type === 'element:click' && onStatusClick) {
        const { data } = event;
        onStatusClick(data.status, data.day);
      }
    },
  };

  return <Column {...config} />;
};

type Props = {
  data?: TaskStatusData[];
  loading?: boolean;
  error?: any;
  onRetry?: () => void;
  onViewAll?: () => void;
  onStatusClick?: (status: string, day: string) => void;
  title?: string;
  totalNew?: number;
  totalInProgress?: number;
  totalCompleted?: number;
  trendNew?: 'up' | 'down' | 'neutral';
  trendInProgress?: 'up' | 'down' | 'neutral';
  trendCompleted?: 'up' | 'down' | 'neutral';
} & CardProps;

export const TasksChartCard = ({
  data,
  loading,
  error,
  onRetry,
  onViewAll,
  onStatusClick,
  title = '任务统计',
  totalNew = 0,
  totalInProgress = 0,
  totalCompleted = 0,
  trendNew = 'neutral',
  trendInProgress = 'neutral',
  trendCompleted = 'neutral',
  ...others
}: Props) => {
  const getState = (): 'loading' | 'error' | 'empty' | 'success' => {
    if (loading) return 'loading';
    if (error) return 'error';
    if (!data || data.length === 0) return 'empty';
    return 'success';
  };

  const renderSummary = () => {
    const total = totalNew + totalInProgress + totalCompleted;
    
    return (
      <Flex wrap="wrap" gap="middle" style={{ marginBottom: 24 }}>
        <Flex vertical gap="small" style={{ minWidth: 100 }}>
          <Flex align="center" gap="small">
            <Tag color="blue" style={{ margin: 0 }}>新增</Tag>
            <Tooltip title="本周新增任务数">
              <InfoCircleOutlined style={{ color: '#8c8c8c', fontSize: 12 }} />
            </Tooltip>
          </Flex>
          <Statistic
            value={totalNew}
            suffix={
              trendNew !== 'neutral' && (
                <span style={{ fontSize: 12 }}>
                  {trendNew === 'up' ? (
                    <ArrowUpOutlined style={{ color: '#52c41a' }} />
                  ) : (
                    <ArrowDownOutlined style={{ color: '#ff4d4f' }} />
                  )}
                </span>
              )
            }
            valueStyle={{ fontSize: 20, fontWeight: 600, color: '#1890ff' }}
          />
        </Flex>

        <Flex vertical gap="small" style={{ minWidth: 100 }}>
          <Flex align="center" gap="small">
            <Tag color="gold" style={{ margin: 0 }}>进行中</Tag>
            <Tooltip title="当前进行中的任务数">
              <InfoCircleOutlined style={{ color: '#8c8c8c', fontSize: 12 }} />
            </Tooltip>
          </Flex>
          <Statistic
            value={totalInProgress}
            suffix={
              trendInProgress !== 'neutral' && (
                <span style={{ fontSize: 12 }}>
                  {trendInProgress === 'up' ? (
                    <ArrowUpOutlined style={{ color: '#ff4d4f' }} />
                  ) : (
                    <ArrowDownOutlined style={{ color: '#52c41a' }} />
                  )}
                </span>
              )
            }
            valueStyle={{ fontSize: 20, fontWeight: 600, color: '#faad14' }}
          />
        </Flex>

        <Flex vertical gap="small" style={{ minWidth: 100 }}>
          <Flex align="center" gap="small">
            <Tag color="green" style={{ margin: 0 }}>已完成</Tag>
            <Tooltip title="本周已完成任务数">
              <InfoCircleOutlined style={{ color: '#8c8c8c', fontSize: 12 }} />
            </Tooltip>
          </Flex>
          <Statistic
            value={totalCompleted}
            suffix={
              trendCompleted !== 'neutral' && (
                <span style={{ fontSize: 12 }}>
                  {trendCompleted === 'up' ? (
                    <ArrowUpOutlined style={{ color: '#52c41a' }} />
                  ) : (
                    <ArrowDownOutlined style={{ color: '#ff4d4f' }} />
                  )}
                </span>
              )
            }
            valueStyle={{ fontSize: 20, fontWeight: 600, color: '#52c41a' }}
          />
        </Flex>

        {total > 0 && (
          <Flex vertical gap="small" style={{ minWidth: 100, marginLeft: 'auto' }}>
            <Flex align="center" gap="small">
              <Tag style={{ margin: 0, background: '#f6ffed', borderColor: '#b7eb8f', color: '#52c41a' }}>
                完成率
              </Tag>
            </Flex>
            <Statistic
              value={Math.round((totalCompleted / total) * 100)}
              suffix="%"
              valueStyle={{ fontSize: 20, fontWeight: 600 }}
            />
          </Flex>
        )}
      </Flex>
    );
  };

  const renderContent = () => {
    const state = getState();
    
    return (
      <DataState
        state={state}
        loadingText="正在加载任务统计数据..."
        emptyText="暂无任务数据"
        emptyDescription="当前没有任务统计数据，可能是数据尚未同步"
        errorTitle="任务统计加载失败"
        errorDescription={error?.toString() || '无法获取任务统计数据，请检查网络连接后重试'}
        onRetry={onRetry}
      >
        {renderSummary()}
        <ColumnChart data={data || []} onStatusClick={onStatusClick} />
      </DataState>
    );
  };

  return (
    <Card
      title={
        <Flex align="center" gap="small">
          <Text strong style={{ fontSize: 16 }}>
            {title}
          </Text>
          <Tooltip title="点击图表柱子可查看对应状态的任务详情">
            <InfoCircleOutlined style={{ color: '#8c8c8c', fontSize: 14 }} />
          </Tooltip>
        </Flex>
      }
      extra={
        <Space size="small">
          {onRetry && (
            <Tooltip title="刷新数据">
              <Button
                type="text"
                icon={<ReloadOutlined />}
                onClick={onRetry}
                loading={loading}
              />
            </Tooltip>
          )}
          {onViewAll && (
            <Button type="primary" size="small" onClick={onViewAll}>
              查看详情
            </Button>
          )}
        </Space>
      }
      {...others}
    >
      {renderContent()}
    </Card>
  );
};
