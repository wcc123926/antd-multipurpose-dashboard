import {
  Button,
  CardProps,
  Col,
  Flex,
  Progress,
  Row,
  Statistic,
  Tag,
  Tooltip,
  Typography,
} from 'antd';
import {
  ArrowUpOutlined,
  ArrowDownOutlined,
  InfoCircleOutlined,
  RightOutlined,
  ProjectOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { Card, DataState, StatsCard } from '../../../index';
import CountUp from 'react-countup';

const { Text, Title } = Typography;

export type BusinessOverviewData = {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  totalTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
  completedTasks: number;
  overdueTasks: number;
  totalTeamMembers: number;
  activeMembers: number;
  monthlyCompletionRate: number;
  weeklyCompletionRate: number;
  trend: 'up' | 'down' | 'neutral';
  trendValue: string;
};

type Props = {
  data?: Partial<BusinessOverviewData>;
  loading?: boolean;
  error?: any;
  onRetry?: () => void;
  onViewProjects?: () => void;
  onViewTasks?: () => void;
  onViewTeam?: () => void;
  onFilterPendingTasks?: () => void;
  onFilterInProgressTasks?: () => void;
  onFilterCompletedTasks?: () => void;
  onFilterOverdueTasks?: () => void;
} & CardProps;

export const BusinessOverviewCard = ({
  data,
  loading,
  error,
  onRetry,
  onViewProjects,
  onViewTasks,
  onViewTeam,
  onFilterPendingTasks,
  onFilterInProgressTasks,
  onFilterCompletedTasks,
  onFilterOverdueTasks,
  ...others
}: Props) => {
  const getState = (): 'loading' | 'error' | 'empty' | 'success' => {
    if (loading) return 'loading';
    if (error) return 'error';
    return 'success';
  };

  const {
    totalProjects = 0,
    activeProjects = 0,
    completedProjects = 0,
    totalTasks = 0,
    pendingTasks = 0,
    inProgressTasks = 0,
    completedTasks = 0,
    overdueTasks = 0,
    totalTeamMembers = 0,
    activeMembers = 0,
    monthlyCompletionRate = 0,
    weeklyCompletionRate = 0,
    trend = 'neutral',
    trendValue = '',
  } = data || {};

  const projectCompletionRate = totalProjects > 0 
    ? Math.round((completedProjects / totalProjects) * 100) 
    : 0;
  
  const taskCompletionRate = totalTasks > 0 
    ? Math.round((completedTasks / totalTasks) * 100) 
    : 0;

  const renderContent = () => {
    const state = getState();
    
    return (
      <DataState
        state={state}
        loadingText="正在加载业务概览数据..."
        emptyText="暂无业务数据"
        emptyDescription="当前没有业务数据，可能是系统正在初始化"
        errorTitle="业务数据加载失败"
        errorDescription={error?.toString() || '无法获取业务概览数据，请检查网络连接后重试'}
        onRetry={onRetry}
      >
        <Flex vertical gap="large">
          <Flex justify="space-between" align="flex-start" wrap="wrap" gap="middle">
            <Flex vertical gap="small" style={{ maxWidth: 500 }}>
              <Title level={4} style={{ margin: 0 }}>
                业务概览
              </Title>
              <Text type="secondary">
                实时监控项目进度、任务完成情况和团队活跃度
              </Text>
            </Flex>
            
            {trend !== 'neutral' && trendValue && (
              <Flex align="center" gap="small">
                <Tag color={trend === 'up' ? 'green' : 'red'}>
                  本周趋势
                </Tag>
                <Flex align="center" gap="small">
                  {trend === 'up' ? (
                    <ArrowUpOutlined style={{ color: '#52c41a', fontSize: 16 }} />
                  ) : (
                    <ArrowDownOutlined style={{ color: '#ff4d4f', fontSize: 16 }} />
                  )}
                  <Text
                    strong
                    style={{
                      fontSize: 18,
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

          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} lg={6}>
              <Card 
                hoverable 
                onClick={onViewProjects}
                style={{ height: '100%' }}
              >
                <Flex vertical gap="middle" style={{ height: '100%' }}>
                  <Flex justify="space-between" align="center">
                    <Flex align="center" gap="small">
                      <ProjectOutlined style={{ fontSize: 20, color: '#1890ff' }} />
                      <Text strong>项目</Text>
                    </Flex>
                    <Tooltip title="项目总数">
                      <InfoCircleOutlined style={{ color: '#8c8c8c', fontSize: 12 }} />
                    </Tooltip>
                  </Flex>
                  
                  <Flex justify="space-between" align="baseline">
                    <Statistic
                      value={<CountUp end={totalProjects} duration={1} />}
                      valueStyle={{ fontSize: 28, fontWeight: 700, color: '#1890ff' }}
                    />
                    <Flex vertical gap="small" align="flex-end">
                      <Flex gap="small" align="center">
                        <Text type="secondary" style={{ fontSize: 12 }}>进行中</Text>
                        <Text strong style={{ fontSize: 14, color: '#faad14' }}>
                          {activeProjects}
                        </Text>
                      </Flex>
                      <Flex gap="small" align="center">
                        <Text type="secondary" style={{ fontSize: 12 }}>已完成</Text>
                        <Text strong style={{ fontSize: 14, color: '#52c41a' }}>
                          {completedProjects}
                        </Text>
                      </Flex>
                    </Flex>
                  </Flex>

                  <Flex vertical gap="small" style={{ marginTop: 'auto' }}>
                    <Flex justify="space-between" align="center">
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        完成率
                      </Text>
                      <Text strong style={{ fontSize: 12 }}>
                        {projectCompletionRate}%
                      </Text>
                    </Flex>
                    <Progress
                      percent={projectCompletionRate}
                      size="small"
                      strokeColor="#1890ff"
                      showInfo={false}
                    />
                  </Flex>
                </Flex>
              </Card>
            </Col>

            <Col xs={24} sm={12} lg={6}>
              <Card 
                hoverable 
                onClick={onViewTasks}
                style={{ height: '100%' }}
              >
                <Flex vertical gap="middle" style={{ height: '100%' }}>
                  <Flex justify="space-between" align="center">
                    <Flex align="center" gap="small">
                      <CheckCircleOutlined style={{ fontSize: 20, color: '#52c41a' }} />
                      <Text strong>任务</Text>
                    </Flex>
                    <Tooltip title="任务总数">
                      <InfoCircleOutlined style={{ color: '#8c8c8c', fontSize: 12 }} />
                    </Tooltip>
                  </Flex>
                  
                  <Flex justify="space-between" align="baseline">
                    <Statistic
                      value={<CountUp end={totalTasks} duration={1} />}
                      valueStyle={{ fontSize: 28, fontWeight: 700, color: '#52c41a' }}
                    />
                    <Flex vertical gap="small" align="flex-end">
                      <Flex 
                        gap="small" 
                        align="center"
                        onClick={(e) => {
                          e.stopPropagation();
                          onFilterInProgressTasks?.();
                        }}
                        style={{ 
                          cursor: onFilterInProgressTasks ? 'pointer' : 'default',
                          padding: '2px 8px',
                          borderRadius: 4,
                          transition: 'background 0.2s',
                        }}
                        onMouseEnter={(e) => {
                          if (onFilterInProgressTasks) {
                            e.currentTarget.style.background = 'rgba(250, 173, 20, 0.1)';
                          }
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'transparent';
                        }}
                      >
                        <Text type="secondary" style={{ fontSize: 12 }}>进行中</Text>
                        <Text 
                          strong 
                          style={{ 
                            fontSize: 14, 
                            color: '#faad14',
                            textDecoration: onFilterInProgressTasks ? 'underline' : 'none',
                          }}
                        >
                          {inProgressTasks}
                        </Text>
                      </Flex>
                      <Flex 
                        gap="small" 
                        align="center"
                        onClick={(e) => {
                          e.stopPropagation();
                          onFilterCompletedTasks?.();
                        }}
                        style={{ 
                          cursor: onFilterCompletedTasks ? 'pointer' : 'default',
                          padding: '2px 8px',
                          borderRadius: 4,
                          transition: 'background 0.2s',
                        }}
                        onMouseEnter={(e) => {
                          if (onFilterCompletedTasks) {
                            e.currentTarget.style.background = 'rgba(82, 196, 26, 0.1)';
                          }
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'transparent';
                        }}
                      >
                        <Text type="secondary" style={{ fontSize: 12 }}>已完成</Text>
                        <Text 
                          strong 
                          style={{ 
                            fontSize: 14, 
                            color: '#52c41a',
                            textDecoration: onFilterCompletedTasks ? 'underline' : 'none',
                          }}
                        >
                          {completedTasks}
                        </Text>
                      </Flex>
                    </Flex>
                  </Flex>

                  <Flex vertical gap="small" style={{ marginTop: 'auto' }}>
                    <Flex justify="space-between" align="center">
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        完成率
                      </Text>
                      <Text strong style={{ fontSize: 12 }}>
                        {taskCompletionRate}%
                      </Text>
                    </Flex>
                    <Progress
                      percent={taskCompletionRate}
                      size="small"
                      strokeColor="#52c41a"
                      showInfo={false}
                    />
                  </Flex>

                  {overdueTasks > 0 && (
                    <Flex 
                      gap="small" 
                      align="center" 
                      style={{ 
                        marginTop: 8,
                        padding: '8px 12px',
                        background: '#fff2f0',
                        borderRadius: 6,
                        border: '1px solid #ffccc7',
                        cursor: onFilterOverdueTasks ? 'pointer' : 'default',
                        transition: 'all 0.2s',
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onFilterOverdueTasks?.();
                      }}
                      onMouseEnter={(e) => {
                        if (onFilterOverdueTasks) {
                          e.currentTarget.style.background = '#ffccc7';
                        }
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = '#fff2f0';
                      }}
                    >
                      <ClockCircleOutlined style={{ color: '#ff4d4f', fontSize: 16 }} />
                      <Text type="danger" style={{ fontSize: 13, fontWeight: 500 }}>
                        ⚠️ {overdueTasks} 个任务已逾期
                        {onFilterOverdueTasks && (
                          <Text type="danger" style={{ fontSize: 12, marginLeft: 4 }}>
                            (点击查看)
                          </Text>
                        )}
                      </Text>
                    </Flex>
                  )}
                </Flex>
              </Card>
            </Col>

            <Col xs={24} sm={12} lg={6}>
              <Card 
                hoverable 
                onClick={onViewTeam}
                style={{ height: '100%' }}
              >
                <Flex vertical gap="middle" style={{ height: '100%' }}>
                  <Flex justify="space-between" align="center">
                    <Flex align="center" gap="small">
                      <TeamOutlined style={{ fontSize: 20, color: '#722ed1' }} />
                      <Text strong>团队</Text>
                    </Flex>
                    <Tooltip title="团队成员总数">
                      <InfoCircleOutlined style={{ color: '#8c8c8c', fontSize: 12 }} />
                    </Tooltip>
                  </Flex>
                  
                  <Flex justify="space-between" align="baseline">
                    <Statistic
                      value={<CountUp end={totalTeamMembers} duration={1} />}
                      valueStyle={{ fontSize: 28, fontWeight: 700, color: '#722ed1' }}
                    />
                    <Flex vertical gap="small" align="flex-end">
                      <Flex gap="small" align="center">
                        <Text type="secondary" style={{ fontSize: 12 }}>活跃成员</Text>
                        <Text strong style={{ fontSize: 14, color: '#722ed1' }}>
                          {activeMembers}
                        </Text>
                      </Flex>
                    </Flex>
                  </Flex>

                  <Flex vertical gap="small" style={{ marginTop: 'auto' }}>
                    <Flex justify="space-between" align="center">
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        月完成率
                      </Text>
                      <Text strong style={{ fontSize: 12 }}>
                        {monthlyCompletionRate}%
                      </Text>
                    </Flex>
                    <Progress
                      percent={monthlyCompletionRate}
                      size="small"
                      strokeColor="#722ed1"
                      showInfo={false}
                    />
                  </Flex>
                </Flex>
              </Card>
            </Col>

            <Col xs={24} sm={12} lg={6}>
              <Card style={{ height: '100%', background: 'linear-gradient(135deg, #1890ff 0%, #722ed1 100%)' }}>
                <Flex vertical gap="middle" style={{ height: '100%', color: '#fff' }}>
                  <Flex justify="space-between" align="center">
                    <Text strong style={{ color: '#fff', fontSize: 14 }}>
                      月度目标
                    </Text>
                    <RightOutlined style={{ color: 'rgba(255,255,255,0.7)' }} />
                  </Flex>
                  
                  <Flex vertical gap="small" style={{ marginTop: 8 }}>
                    <Flex justify="space-between" align="center">
                      <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12 }}>
                        总体进度
                      </Text>
                      <Text strong style={{ color: '#fff', fontSize: 16 }}>
                        {monthlyCompletionRate}%
                      </Text>
                    </Flex>
                    <Progress
                      percent={monthlyCompletionRate}
                      size="small"
                      strokeColor="#fff"
                      trailColor="rgba(255,255,255,0.3)"
                      showInfo={false}
                    />
                  </Flex>

                  <Flex vertical gap="small" style={{ marginTop: 'auto' }}>
                    <Flex justify="space-between" align="center">
                      <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12 }}>
                        周完成率
                      </Text>
                      <Text strong style={{ color: '#fff', fontSize: 14 }}>
                        {weeklyCompletionRate}%
                      </Text>
                    </Flex>
                    <Progress
                      percent={weeklyCompletionRate}
                      size="small"
                      strokeColor="rgba(255,255,255,0.8)"
                      trailColor="rgba(255,255,255,0.2)"
                      showInfo={false}
                    />
                  </Flex>

                  <Button 
                    type="default" 
                    size="small"
                    style={{ 
                      background: 'rgba(255,255,255,0.2)', 
                      borderColor: 'rgba(255,255,255,0.3)',
                      color: '#fff',
                      marginTop: 8,
                    }}
                    icon={<RightOutlined />}
                  >
                    查看详细报告
                  </Button>
                </Flex>
              </Card>
            </Col>
          </Row>
        </Flex>
      </DataState>
    );
  };

  return (
    <Card {...others} style={{ border: 'none', boxShadow: 'none', ...others.style }}>
      {renderContent()}
    </Card>
  );
};
