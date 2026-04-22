import { useRef, useState, useMemo, useCallback } from 'react';
import {
  BusinessOverviewCard,
  NotificationsCard,
  PageHeader,
  ProjectsCard,
  TasksChartCard,
  TasksListCard,
  WeeklyActivityCard,
} from '../../components';
import {
  Button,
  Card,
  Carousel,
  CarouselProps,
  Checkbox,
  Col,
  DatePicker,
  Drawer,
  Flex,
  message,
  Modal,
  Row,
  Select,
  Space,
  Tag,
  Tooltip,
  Typography,
} from 'antd';
import {
  HomeOutlined,
  PieChartOutlined,
  FilterOutlined,
  ReloadOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  CheckCircleOutlined,
  PlusOutlined,
  WarningOutlined,
  InboxOutlined,
} from '@ant-design/icons';
import { DASHBOARD_ITEMS } from '../../constants';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useStylesContext } from '../../context';
import { useFetchData } from '../../hooks';
import { Projects, Tasks, Notifications } from '../../types';
import { TaskStatusData, WeeklyActivityData } from '../../components/dashboard/default';

const { Text, Title } = Typography;
const { Option } = Select;

const CAROUSEL_PROPS: CarouselProps = {
  slidesToShow: 1,
  slidesToScroll: 1,
  dots: true,
  autoplay: false,
};

export const DefaultDashboardPage = () => {
  console.log('[DefaultDashboardPage] Rendering');
  const stylesContext = useStylesContext();
  const sliderRef1 = useRef<any>(null);
  const sliderRef2 = useRef<any>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [taskDetailModal, setTaskDetailModal] = useState<{
    visible: boolean;
    task: Tasks | null;
  }>({ visible: false, task: null });
  const [selectedTaskStatus, setSelectedTaskStatus] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [filterOverdue, setFilterOverdue] = useState<boolean>(false);
  const [messageApi, contextHolder] = message.useMessage();

  const {
    data: tasksListDataRaw,
    error: tasksListError,
    loading: tasksListLoading,
    refetch: refetchTasks,
  } = useFetchData<Tasks[]>('/antd/tasks');
  const tasksListData = tasksListDataRaw ?? [];

  const {
    data: projectsDataRaw,
    error: projectsError,
    loading: projectsLoading,
    refetch: refetchProjects,
  } = useFetchData<Projects[]>('/antd/projects');
  const projectsData = projectsDataRaw ?? [];

  const {
    data: notificationsDataRaw,
    error: notificationsError,
    loading: notificationsLoading,
    refetch: refetchNotifications,
  } = useFetchData<Notifications[]>('/antd/notifications');
  const notificationsData = notificationsDataRaw ?? [];

  const businessOverviewData = useMemo(() => {
    const activeProjects = projectsData.filter(
      (p) => p.status.toLowerCase() === 'in progress'
    ).length;
    const completedProjects = projectsData.filter(
      (p) => p.status.toLowerCase() === 'completed'
    ).length;
    
    const pendingTasks = tasksListData.filter((t) => t.status === 0).length;
    const inProgressTasks = tasksListData.filter((t) => t.status === 1).length;
    const completedTasks = tasksListData.filter((t) => t.status === 2).length;
    const overdueTasks = tasksListData.filter((t) => {
      const dueDate = new Date(t.due_date);
      const today = new Date();
      return dueDate < today && t.status !== 2;
    }).length;

    const monthlyCompletionRate = tasksListData.length > 0 
      ? Math.round((completedTasks / tasksListData.length) * 100) 
      : 0;
    const weeklyCompletionRate = Math.min(monthlyCompletionRate + 5, 100);

    return {
      totalProjects: projectsData.length,
      activeProjects,
      completedProjects,
      totalTasks: tasksListData.length,
      pendingTasks,
      inProgressTasks,
      completedTasks,
      overdueTasks,
      totalTeamMembers: 8,
      activeMembers: 6,
      monthlyCompletionRate,
      weeklyCompletionRate,
      trend: 'up' as const,
      trendValue: '+12%',
    };
  }, [projectsData, tasksListData]);

  const weeklyActivityData: WeeklyActivityData[] = useMemo(() => {
    return [
      { day: '周一', value: 15 },
      { day: '周二', value: 28 },
      { day: '周三', value: 32 },
      { day: '周四', value: 25 },
      { day: '周五', value: 18 },
      { day: '周六', value: 12 },
      { day: '周日', value: 8 },
    ];
  }, []);

  const tasksChartData: TaskStatusData[] = useMemo(() => {
    return [
      { day: '周一', value: 12, status: 'new' },
      { day: '周二', value: 18, status: 'new' },
      { day: '周三', value: 15, status: 'new' },
      { day: '周四', value: 22, status: 'new' },
      { day: '周五', value: 14, status: 'new' },
      { day: '周六', value: 8, status: 'new' },
      { day: '周日', value: 5, status: 'new' },
      { day: '周一', value: 20, status: 'in progress' },
      { day: '周二', value: 25, status: 'in progress' },
      { day: '周三', value: 18, status: 'in progress' },
      { day: '周四', value: 15, status: 'in progress' },
      { day: '周五', value: 22, status: 'in progress' },
      { day: '周六', value: 12, status: 'in progress' },
      { day: '周日', value: 8, status: 'in progress' },
      { day: '周一', value: 8, status: 'completed' },
      { day: '周二', value: 12, status: 'completed' },
      { day: '周三', value: 15, status: 'completed' },
      { day: '周四', value: 18, status: 'completed' },
      { day: '周五', value: 10, status: 'completed' },
      { day: '周六', value: 6, status: 'completed' },
      { day: '周日', value: 4, status: 'completed' },
    ];
  }, []);

  const handleRefreshAll = useCallback(() => {
    messageApi.loading('正在刷新数据...', 0.5).then(() => {
      refetchTasks();
      refetchProjects();
      refetchNotifications();
      messageApi.success('数据已刷新');
    });
  }, [refetchTasks, refetchProjects, refetchNotifications, messageApi]);

  const handleFilterByTaskStatus = useCallback((statusType: 'pending' | 'inProgress' | 'completed' | 'overdue') => {
    if (statusType === 'overdue') {
      setFilterOverdue(true);
      setSelectedTaskStatus(null);
      setSelectedDate(null);
      messageApi.success('已筛选逾期任务');
      return;
    }
    
    setFilterOverdue(false);
    
    let status: string | null = null;
    
    switch (statusType) {
      case 'pending':
        status = 'new';
        break;
      case 'inProgress':
        status = 'in progress';
        break;
      case 'completed':
        status = 'completed';
        break;
    }
    
    if (status) {
      setSelectedTaskStatus(status);
      setSelectedDate(null);
      const statusMap: Record<string, string> = {
        'new': '新增',
        'in progress': '进行中',
        'completed': '已完成',
      };
      messageApi.success(`已筛选${statusMap[status]}任务`);
    }
  }, [messageApi]);

  const handleViewTask = useCallback((task: Tasks) => {
    setTaskDetailModal({ visible: true, task });
  }, []);

  const handleEditTask = useCallback((task: Tasks) => {
    messageApi.info(`编辑任务: ${task.name}`);
  }, [messageApi]);

  const handleDeleteTask = useCallback((task: Tasks) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除任务 "${task.name}" 吗？此操作不可撤销。`,
      okText: '删除',
      okType: 'danger',
      cancelText: '取消',
      onOk: () => {
        messageApi.success(`任务已删除: ${task.name}`);
      },
    });
  }, [messageApi]);

  const handleCompleteTask = useCallback((task: Tasks) => {
    if (task.status === 2) {
      messageApi.info('该任务已经完成');
      return;
    }
    messageApi.success(`任务已标记为完成: ${task.name}`);
  }, [messageApi]);

  const handleStatusClick = useCallback((status: string, day: string) => {
    const statusMap: Record<string, string> = {
      'new': '新增',
      'in progress': '进行中',
      'completed': '已完成',
    };
    setSelectedTaskStatus(status);
    setSelectedDate(day);
    messageApi.info(`筛选 ${day} 的${statusMap[status] || status}任务`);
  }, [messageApi]);

  const handleDayClick = useCallback((day: string, value: number) => {
    setSelectedDate(day);
    messageApi.info(`查看 ${day} 的活动详情，共 ${value} 次活动`);
  }, [messageApi]);

  const filteredTasks = useMemo(() => {
    if (!selectedTaskStatus && !selectedDate && !filterOverdue) {
      return tasksListData;
    }
    
    let result = [...tasksListData];
    
    if (filterOverdue) {
      result = result.filter(t => {
        const dueDate = new Date(t.due_date);
        const today = new Date();
        return dueDate < today && t.status !== 2;
      });
      return result;
    }
    
    if (selectedTaskStatus) {
      const statusMap: Record<string, number> = {
        'new': 0,
        'in progress': 1,
        'completed': 2,
      };
      const targetStatus = statusMap[selectedTaskStatus];
      if (targetStatus !== undefined) {
        result = result.filter(t => t.status === targetStatus);
      }
    }
    
    return result;
  }, [tasksListData, selectedTaskStatus, selectedDate, filterOverdue]);

  const clearFilters = useCallback(() => {
    setSelectedTaskStatus(null);
    setSelectedDate(null);
    setFilterOverdue(false);
    messageApi.success('已清除所有筛选条件');
  }, [messageApi]);

  return (
    <div>
      {contextHolder}
      <Helmet>
        <title>经营概览 | Antd Dashboard</title>
      </Helmet>
      <PageHeader
        title={
          <Flex align="center" gap="small">
            <Title level={4} style={{ margin: 0 }}>
              经营概览
            </Title>
            <Tag color="blue" style={{ margin: 0 }}>
              实时数据
            </Tag>
          </Flex>
        }
        extra={
          <Space size="small">
            {(selectedTaskStatus || selectedDate || filterOverdue) && (
              <Button 
                type="default" 
                onClick={clearFilters}
              >
                清除筛选
              </Button>
            )}
            <Tooltip title="刷新所有数据">
              <Button
                icon={<ReloadOutlined />}
                onClick={handleRefreshAll}
              >
                刷新
              </Button>
            </Tooltip>
            <Button
              type="primary"
              icon={<FilterOutlined />}
              onClick={() => setFilterOpen(true)}
            >
              高级筛选
            </Button>
          </Space>
        }
        breadcrumbs={[
          {
            title: (
              <>
                <HomeOutlined />
                <span>首页</span>
              </>
            ),
            path: '/',
          },
          {
            title: (
              <>
                <PieChartOutlined />
                <span>仪表板</span>
              </>
            ),
            menu: {
              items: DASHBOARD_ITEMS.map((d) => ({
                key: d.title,
                title: <Link to={d.path}>{d.title}</Link>,
              })),
            },
          },
          {
            title: '经营概览',
          },
        ]}
      />

      {(selectedTaskStatus || selectedDate || filterOverdue) && (
        <div style={{ marginBottom: 16, padding: '0 16px' }}>
          <Card 
            size="small" 
            style={{ 
              background: filterOverdue ? '#fff2f0' : '#f6ffed', 
              border: `1px solid ${filterOverdue ? '#ffccc7' : '#b7eb8f'}`,
              borderRadius: 8,
              transition: 'all 0.3s ease',
            }}
            bodyStyle={{ padding: '12px 16px' }}
          >
            <Flex 
              vertical 
              gap="middle" 
              style={{ width: '100%' }}
            >
              <Flex 
                wrap="wrap" 
                gap="small" 
                align="center"
                style={{ width: '100%' }}
              >
                <Text strong style={{ color: filterOverdue ? '#cf1322' : '#389e0d', marginRight: 8 }}>
                  {filterOverdue ? '⚠️ 逾期任务' : '🎯 筛选结果'}
                </Text>
                <Text type="secondary" style={{ marginRight: 8, fontSize: 13 }}>
                  当前条件：
                </Text>
                <Flex wrap="wrap" gap="small">
                  {filterOverdue && (
                    <Tag 
                      closable 
                      onClose={() => setFilterOverdue(false)}
                      color="red"
                      style={{ margin: 0 }}
                    >
                      🕐 已逾期
                    </Tag>
                  )}
                  {selectedDate && (
                    <Tag 
                      closable 
                      onClose={() => setSelectedDate(null)}
                      color="blue"
                      style={{ margin: 0 }}
                    >
                      📅 {selectedDate}
                    </Tag>
                  )}
                  {selectedTaskStatus && (
                    <Tag 
                      closable 
                      onClose={() => setSelectedTaskStatus(null)}
                      color="green"
                      style={{ margin: 0 }}
                    >
                      {selectedTaskStatus === 'new' ? '🆕 新增' :
                       selectedTaskStatus === 'in progress' ? '⏳ 进行中' :
                       selectedTaskStatus === 'completed' ? '✅ 已完成' : selectedTaskStatus}
                    </Tag>
                  )}
                </Flex>
              </Flex>
              
              <Flex 
                gap="middle" 
                align="center" 
                justify="space-between"
                wrap="wrap"
                style={{ width: '100%' }}
              >
                <Tag 
                  color={filterOverdue ? 'error' : 'success'} 
                  style={{ 
                    margin: 0, 
                    fontSize: 13, 
                    padding: '4px 12px',
                    fontWeight: 500,
                  }}
                >
                  📊 共找到 <Text strong style={{ fontSize: 15 }}>{filteredTasks.length}</Text> 个任务
                </Tag>
                <Button 
                  type="primary" 
                  size="small" 
                  onClick={clearFilters}
                  icon={<span style={{ fontSize: 12 }}>✕</span>}
                  style={{ minWidth: 80, minHeight: 32 }}
                >
                  清除筛选
                </Button>
              </Flex>
            </Flex>
          </Card>
        </div>
      )}

      <Row {...stylesContext?.rowProps} gutter={[16, 16]}>
        <Col span={24}>
          <BusinessOverviewCard
            data={businessOverviewData}
            loading={projectsLoading || tasksListLoading}
            error={projectsError || tasksListError}
            onRetry={handleRefreshAll}
            onViewProjects={() => messageApi.info('查看所有项目')}
            onViewTasks={() => messageApi.info('查看所有任务')}
            onViewTeam={() => messageApi.info('查看团队成员')}
            onFilterPendingTasks={() => handleFilterByTaskStatus('pending')}
            onFilterInProgressTasks={() => handleFilterByTaskStatus('inProgress')}
            onFilterCompletedTasks={() => handleFilterByTaskStatus('completed')}
            onFilterOverdueTasks={() => handleFilterByTaskStatus('overdue')}
          />
        </Col>

        <Col xs={24} lg={12}>
          <WeeklyActivityCard
            data={weeklyActivityData}
            loading={false}
            error={undefined}
            onRetry={handleRefreshAll}
            onViewAll={() => messageApi.info('查看活动详情')}
            onDayClick={handleDayClick}
            title="本周活动趋势"
            totalActivity={weeklyActivityData.reduce((sum, item) => sum + item.value, 0)}
            avgActivity={Math.round(weeklyActivityData.reduce((sum, item) => sum + item.value, 0) / weeklyActivityData.length)}
            maxActivity={Math.max(...weeklyActivityData.map(item => item.value))}
            maxActivityDay={weeklyActivityData.reduce((max, item) => item.value > max.value ? item : max).day}
            trend="up"
            trendValue="+8%"
          />
        </Col>
        <Col xs={24} lg={12}>
          <TasksChartCard
            data={tasksChartData}
            loading={false}
            error={undefined}
            onRetry={handleRefreshAll}
            onViewAll={() => messageApi.info('查看任务统计详情')}
            onStatusClick={handleStatusClick}
            title="任务状态分布"
            totalNew={tasksChartData.filter(t => t.status === 'new').reduce((sum, t) => sum + t.value, 0)}
            totalInProgress={tasksChartData.filter(t => t.status === 'in progress').reduce((sum, t) => sum + t.value, 0)}
            totalCompleted={tasksChartData.filter(t => t.status === 'completed').reduce((sum, t) => sum + t.value, 0)}
            trendNew="up"
            trendInProgress="down"
            trendCompleted="up"
          />
        </Col>

        <Col span={24}>
          <TasksListCard
            data={filteredTasks}
            error={tasksListError}
            loading={tasksListLoading}
            onRetry={refetchTasks}
            onViewTask={handleViewTask}
            onEditTask={handleEditTask}
            onDeleteTask={handleDeleteTask}
            onCompleteTask={handleCompleteTask}
            onViewAll={() => messageApi.info('查看所有任务')}
            title={selectedTaskStatus || selectedDate || filterOverdue ? '筛选后的任务列表' : '任务列表'}
            isFiltered={!!(selectedTaskStatus || selectedDate || filterOverdue)}
            onClearFilter={clearFilters}
            originalTotal={tasksListData.length}
          />
        </Col>

        <Col xs={24} sm={12} lg={8}>
          <Card
            title={
              <Flex align="center" gap="small">
                <Text strong>进行中的项目</Text>
                {projectsData.filter(p => p.status.toLowerCase() === 'in progress').length > 0 && (
                  <Tag color="processing" style={{ margin: 0, fontSize: 11 }}>
                    {projectsData.filter(p => p.status.toLowerCase() === 'in progress').length} 个
                  </Tag>
                )}
              </Flex>
            }
            extra={
              <Button size="small" onClick={() => messageApi.info('查看所有进行中的项目')}>
                查看全部
              </Button>
            }
            variant="borderless"
            style={{ height: '100%' }}
          >
            {projectsError ? (
              <Flex vertical align="center" justify="center" style={{ minHeight: 200 }}>
                <WarningOutlined style={{ fontSize: 48, color: '#ff4d4f', marginBottom: 16 }} />
                <Text type="danger" strong>加载失败</Text>
                <Text type="secondary" style={{ marginTop: 8, marginBottom: 16 }}>
                  {projectsError.toString()}
                </Text>
                <Button type="primary" icon={<ReloadOutlined />} onClick={refetchProjects}>
                  重新加载
                </Button>
              </Flex>
            ) : projectsLoading ? (
              <Flex vertical align="center" justify="center" style={{ minHeight: 200 }}>
                <div className="ant-spin ant-spin-spinning">
                  <span className="ant-spin-dot ant-spin-dot-spin">
                    <i className="ant-spin-dot-item"></i>
                    <i className="ant-spin-dot-item"></i>
                    <i className="ant-spin-dot-item"></i>
                    <i className="ant-spin-dot-item"></i>
                  </span>
                </div>
                <Text type="secondary" style={{ marginTop: 16 }}>
                  正在加载项目数据...
                </Text>
              </Flex>
            ) : projectsData.filter(p => p.status.toLowerCase() === 'in progress').length === 0 ? (
              <Flex vertical align="center" justify="center" style={{ minHeight: 200 }}>
                <InboxOutlined style={{ fontSize: 48, color: '#d9d9d9', marginBottom: 16 }} />
                <Text strong>暂无进行中的项目</Text>
                <Text type="secondary" style={{ marginTop: 8 }}>
                  所有项目都已完成或处于暂停状态
                </Text>
              </Flex>
            ) : (
              <Carousel
                ref={sliderRef1}
                {...stylesContext?.carouselProps}
                {...CAROUSEL_PROPS}
              >
                {projectsData
                  .filter((p) => p.status.toLowerCase() === 'in progress')
                  .slice(0, 4)
                  .map((p) => (
                    <div key={p.project_id} style={{ padding: '0 8px' }}>
                      <ProjectsCard
                        project={p}
                        size="small"
                        style={{ margin: 0 }}
                      />
                    </div>
                  ))}
              </Carousel>
            )}
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={8}>
          <Card
            title={
              <Flex align="center" gap="small">
                <Text strong>等待中的项目</Text>
                {projectsData.filter(p => p.status.toLowerCase() === 'on hold').length > 0 && (
                  <Tag color="warning" style={{ margin: 0, fontSize: 11 }}>
                    {projectsData.filter(p => p.status.toLowerCase() === 'on hold').length} 个
                  </Tag>
                )}
              </Flex>
            }
            extra={
              <Button size="small" onClick={() => messageApi.info('查看所有等待中的项目')}>
                查看全部
              </Button>
            }
            variant="borderless"
            style={{ height: '100%' }}
          >
            {projectsError ? (
              <Flex vertical align="center" justify="center" style={{ minHeight: 200 }}>
                <WarningOutlined style={{ fontSize: 48, color: '#ff4d4f', marginBottom: 16 }} />
                <Text type="danger" strong>加载失败</Text>
                <Text type="secondary" style={{ marginTop: 8, marginBottom: 16 }}>
                  {projectsError.toString()}
                </Text>
                <Button type="primary" icon={<ReloadOutlined />} onClick={refetchProjects}>
                  重新加载
                </Button>
              </Flex>
            ) : projectsLoading ? (
              <Flex vertical align="center" justify="center" style={{ minHeight: 200 }}>
                <div className="ant-spin ant-spin-spinning">
                  <span className="ant-spin-dot ant-spin-dot-spin">
                    <i className="ant-spin-dot-item"></i>
                    <i className="ant-spin-dot-item"></i>
                    <i className="ant-spin-dot-item"></i>
                    <i className="ant-spin-dot-item"></i>
                  </span>
                </div>
                <Text type="secondary" style={{ marginTop: 16 }}>
                  正在加载项目数据...
                </Text>
              </Flex>
            ) : projectsData.filter(p => p.status.toLowerCase() === 'on hold').length === 0 ? (
              <Flex vertical align="center" justify="center" style={{ minHeight: 200 }}>
                <CheckCircleOutlined style={{ fontSize: 48, color: '#52c41a', marginBottom: 16 }} />
                <Text strong>暂无等待中的项目</Text>
                <Text type="secondary" style={{ marginTop: 8 }}>
                  所有项目都在正常进行中
                </Text>
              </Flex>
            ) : (
              <Carousel
                ref={sliderRef2}
                {...stylesContext?.carouselProps}
                {...CAROUSEL_PROPS}
              >
                {projectsData
                  .filter((p) => p.status.toLowerCase() === 'on hold')
                  .slice(0, 4)
                  .map((p) => (
                    <div key={p.project_id} style={{ padding: '0 8px' }}>
                      <ProjectsCard
                        project={p}
                        size="small"
                        style={{ margin: 0 }}
                      />
                    </div>
                  ))}
              </Carousel>
            )}
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <NotificationsCard
            data={notificationsData}
            error={notificationsError}
            loading={notificationsLoading}
          />
        </Col>
      </Row>

      <Drawer
        title={
          <Flex align="center" gap="small">
            <FilterOutlined />
            <Text strong>高级筛选</Text>
          </Flex>
        }
        placement="right"
        onClose={() => setFilterOpen(false)}
        open={filterOpen}
        width={360}
        styles={{
          body: { padding: 16 },
        }}
        footer={
          <Flex gap="small" justify="flex-end">
            <Button onClick={() => setFilterOpen(false)}>
              取消
            </Button>
            <Button 
              type="primary" 
              onClick={() => {
                setFilterOpen(false);
                messageApi.success('筛选条件已应用');
              }}
            >
              应用筛选
            </Button>
          </Flex>
        }
      >
        <Flex vertical gap="large">
          <Flex vertical gap="small">
            <Text strong>日期范围</Text>
            <DatePicker.RangePicker 
              style={{ width: '100%' }} 
              placeholder={['开始日期', '结束日期']}
            />
          </Flex>

          <Flex vertical gap="small">
            <Text strong>项目状态</Text>
            <Checkbox.Group defaultValue={['in progress', 'on hold']}>
              <Flex vertical gap="small">
                <Checkbox value="in progress">进行中</Checkbox>
                <Checkbox value="completed">已完成</Checkbox>
                <Checkbox value="on hold">暂停</Checkbox>
              </Flex>
            </Checkbox.Group>
          </Flex>

          <Flex vertical gap="small">
            <Text strong>任务优先级</Text>
            <Select
              mode="multiple"
              placeholder="请选择优先级"
              style={{ width: '100%' }}
              defaultValue={[1, 2]}
            >
              <Option value={0}>低优先级</Option>
              <Option value={1}>中优先级</Option>
              <Option value={2}>高优先级</Option>
            </Select>
          </Flex>

          <Flex vertical gap="small">
            <Text strong>任务状态</Text>
            <Checkbox.Group defaultValue={[0, 1]}>
              <Flex vertical gap="small">
                <Checkbox value={0}>未开始</Checkbox>
                <Checkbox value={1}>进行中</Checkbox>
                <Checkbox value={2}>已完成</Checkbox>
              </Flex>
            </Checkbox.Group>
          </Flex>

          <Button 
            type="default" 
            block
            onClick={() => {
              messageApi.info('已重置筛选条件');
            }}
          >
            重置筛选
          </Button>
        </Flex>
      </Drawer>

      <Modal
        title={
          <Flex align="center" gap="small">
            <EyeOutlined />
            <Text strong>任务详情</Text>
          </Flex>
        }
        open={taskDetailModal.visible}
        onCancel={() => setTaskDetailModal({ visible: false, task: null })}
        footer={
          taskDetailModal.task ? (
            <Space>
              <Button 
                onClick={() => handleEditTask(taskDetailModal.task!)}
                icon={<EditOutlined />}
              >
                编辑
              </Button>
              <Button 
                onClick={() => handleCompleteTask(taskDetailModal.task!)}
                icon={<CheckCircleOutlined />}
                type={taskDetailModal.task.status === 2 ? 'default' : 'primary'}
                disabled={taskDetailModal.task.status === 2}
              >
                {taskDetailModal.task.status === 2 ? '已完成' : '标记完成'}
              </Button>
              <Button 
                danger
                onClick={() => handleDeleteTask(taskDetailModal.task!)}
                icon={<DeleteOutlined />}
              >
                删除
              </Button>
            </Space>
          ) : null
        }
        width={640}
      >
        {taskDetailModal.task && (
          <Flex vertical gap="large">
            <Card size="small" title="基本信息">
              <Flex vertical gap="middle">
                <Flex justify="space-between" align="center">
                  <Text type="secondary">任务名称</Text>
                  <Text strong>{taskDetailModal.task.name}</Text>
                </Flex>
                <Flex justify="space-between" align="center">
                  <Text type="secondary">任务描述</Text>
                  <Text>{taskDetailModal.task.description || '暂无描述'}</Text>
                </Flex>
                <Flex justify="space-between" align="center">
                  <Text type="secondary">优先级</Text>
                  <Tag color={
                    taskDetailModal.task.priority === 0 ? 'default' :
                    taskDetailModal.task.priority === 1 ? 'orange' : 'red'
                  }>
                    {taskDetailModal.task.priority === 0 ? '低' :
                     taskDetailModal.task.priority === 1 ? '中' : '高'}
                  </Tag>
                </Flex>
                <Flex justify="space-between" align="center">
                  <Text type="secondary">状态</Text>
                  <Tag color={
                    taskDetailModal.task.status === 0 ? 'warning' :
                    taskDetailModal.task.status === 1 ? 'processing' : 'success'
                  }>
                    {taskDetailModal.task.status === 0 ? '未开始' :
                     taskDetailModal.task.status === 1 ? '进行中' : '已完成'}
                  </Tag>
                </Flex>
              </Flex>
            </Card>

            <Card size="small" title="时间信息">
              <Flex vertical gap="middle">
                <Flex justify="space-between" align="center">
                  <Text type="secondary">截止日期</Text>
                  <Text 
                    style={{ 
                      color: new Date(taskDetailModal.task.due_date) < new Date() && taskDetailModal.task.status !== 2
                        ? '#ff4d4f' 
                        : 'inherit' 
                    }}
                  >
                    {taskDetailModal.task.due_date}
                    {new Date(taskDetailModal.task.due_date) < new Date() && taskDetailModal.task.status !== 2 && (
                      <Tag color="red" style={{ marginLeft: 8 }}>已逾期</Tag>
                    )}
                  </Text>
                </Flex>
                {taskDetailModal.task.completed_date && (
                  <Flex justify="space-between" align="center">
                    <Text type="secondary">完成日期</Text>
                    <Text>{taskDetailModal.task.completed_date}</Text>
                  </Flex>
                )}
                <Flex justify="space-between" align="center">
                  <Text type="secondary">预计时长</Text>
                  <Text>{taskDetailModal.task.duration} 小时</Text>
                </Flex>
              </Flex>
            </Card>

            <Card size="small" title="分配信息">
              <Flex vertical gap="middle">
                <Flex justify="space-between" align="center">
                  <Text type="secondary">分配给</Text>
                  <Text strong>{taskDetailModal.task.assigned_to}</Text>
                </Flex>
                <Flex justify="space-between" align="center">
                  <Text type="secondary">任务分类</Text>
                  <Tag>
                    {(() => {
                      const categories: Record<number, string> = {
                        0: '通用', 1: '开发', 2: '设计', 3: '营销',
                        4: '销售', 5: '支持', 6: '人力资源', 7: '财务',
                        8: '运营', 9: '其他'
                      };
                      return categories[taskDetailModal.task.category] || `分类 ${taskDetailModal.task.category}`;
                    })()}
                  </Tag>
                </Flex>
              </Flex>
            </Card>

            {taskDetailModal.task.notes && (
              <Card size="small" title="备注">
                <Text>{taskDetailModal.task.notes}</Text>
              </Card>
            )}
          </Flex>
        )}
      </Modal>
    </div>
  );
};
