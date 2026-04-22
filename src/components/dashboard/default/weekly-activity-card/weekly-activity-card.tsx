import { Area } from '@ant-design/charts';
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
  FireOutlined,
} from '@ant-design/icons';
import { Card, DataState } from '../../../index.ts';

const { Text } = Typography;

export type WeeklyActivityData = {
  day: string;
  value: number;
};

type ChartProps = {
  data: WeeklyActivityData[];
  onDayClick?: (day: string, value: number) => void;
};

const AreaChart = ({ data, onDayClick }: ChartProps) => {
  const config = {
    data,
    xField: 'day',
    yField: 'value',
    xAxis: {
      range: [0, 1],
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
    smooth: true,
    areaStyle: {
      fill: 'l(270) 0:#ffffff 0.5:#e6f7ff 1:#1890ff',
    },
    color: '#1890ff',
    point: {
      size: 3,
      style: {
        fill: '#1890ff',
        stroke: '#fff',
        lineWidth: 2,
      },
    },
    tooltip: {
      title: '日期',
      formatter: (datum: any) => {
        return {
          name: '活动量',
          value: `${datum.value} 次`,
        };
      },
    },
    label: {
      style: {
        fill: '#595959',
        fontSize: 11,
      },
      formatter: (datum: any) => {
        return datum.value > 0 ? datum.value : '';
      },
    },
    onEvent: (chart: any, event: any) => {
      if (event.type === 'element:click' && onDayClick) {
        const { data } = event;
        onDayClick(data.day, data.value);
      }
    },
  };

  return <Area {...config} />;
};

type Props = {
  data?: WeeklyActivityData[];
  loading?: boolean;
  error?: any;
  onRetry?: () => void;
  onViewAll?: () => void;
  onDayClick?: (day: string, value: number) => void;
  title?: string;
  totalActivity?: number;
  avgActivity?: number;
  maxActivity?: number;
  maxActivityDay?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
} & CardProps;

export const WeeklyActivityCard = ({
  data,
  loading,
  error,
  onRetry,
  onViewAll,
  onDayClick,
  title = '本周活动',
  totalActivity = 0,
  avgActivity = 0,
  maxActivity = 0,
  maxActivityDay = '',
  trend = 'neutral',
  trendValue = '',
  ...others
}: Props) => {
  const getState = (): 'loading' | 'error' | 'empty' | 'success' => {
    if (loading) return 'loading';
    if (error) return 'error';
    if (!data || data.length === 0) return 'empty';
    return 'success';
  };

  const renderSummary = () => {
    return (
      <Flex wrap="wrap" gap="middle" style={{ marginBottom: 24 }}>
        <Flex vertical gap="small" style={{ minWidth: 100 }}>
          <Flex align="center" gap="small">
            <Tag color="blue" style={{ margin: 0 }}>总活动量</Tag>
            <Tooltip title="本周累计活动次数">
              <InfoCircleOutlined style={{ color: '#8c8c8c', fontSize: 12 }} />
            </Tooltip>
          </Flex>
          <Statistic
            value={totalActivity}
            valueStyle={{ fontSize: 20, fontWeight: 600, color: '#1890ff' }}
          />
        </Flex>

        <Flex vertical gap="small" style={{ minWidth: 100 }}>
          <Flex align="center" gap="small">
            <Tag color="cyan" style={{ margin: 0 }}>日均活动</Tag>
            <Tooltip title="本周平均每日活动量">
              <InfoCircleOutlined style={{ color: '#8c8c8c', fontSize: 12 }} />
            </Tooltip>
          </Flex>
          <Statistic
            value={avgActivity}
            valueStyle={{ fontSize: 20, fontWeight: 600, color: '#13c2c2' }}
          />
        </Flex>

        <Flex vertical gap="small" style={{ minWidth: 120 }}>
          <Flex align="center" gap="small">
            <Tag color="purple" style={{ margin: 0 }}>
              <FireOutlined style={{ marginRight: 4 }} />
              最活跃日
            </Tag>
          </Flex>
          <Flex vertical>
            <Text strong style={{ fontSize: 16, color: '#722ed1' }}>
              {maxActivityDay}
            </Text>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {maxActivity} 次活动
            </Text>
          </Flex>
        </Flex>

        {trend !== 'neutral' && trendValue && (
          <Flex vertical gap="small" style={{ minWidth: 100, marginLeft: 'auto' }}>
            <Flex align="center" gap="small">
              <Tag
                color={trend === 'up' ? 'green' : 'red'}
                style={{ margin: 0 }}
              >
                环比变化
              </Tag>
            </Flex>
            <Flex align="center" gap="small">
              {trend === 'up' ? (
                <ArrowUpOutlined style={{ color: '#52c41a', fontSize: 16 }} />
              ) : (
                <ArrowDownOutlined style={{ color: '#ff4d4f', fontSize: 16 }} />
              )}
              <Text
                strong
                style={{
                  fontSize: 20,
                  fontWeight: 600,
                  color: trend === 'up' ? '#52c41a' : '#ff4d4f',
                }}
              >
                {trendValue}
              </Text>
            </Flex>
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
        loadingText="正在加载活动数据..."
        emptyText="暂无活动数据"
        emptyDescription="当前没有活动记录，可能是数据尚未同步"
        errorTitle="活动数据加载失败"
        errorDescription={error?.toString() || '无法获取活动数据，请检查网络连接后重试'}
        onRetry={onRetry}
      >
        {renderSummary()}
        <AreaChart data={data || []} onDayClick={onDayClick} />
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
          <Tooltip title="点击图表可查看对应日期的活动详情">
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
