/**
 * Composants disponibles dans TOUTES les leçons MDX, sans import.
 * (Les îlots React sont enveloppés dans un .astro qui porte la directive client:*.)
 */
import Callout from './Callout.astro';
import DeepDive from './DeepDive.astro';
import Steps from './Steps.astro';
import CardGrid from './CardGrid.astro';
import Card from './Card.astro';
import Compare from './Compare.astro';
import Takeaways from './Takeaways.astro';
import KeyIdea from './KeyIdea.astro';
import Stat from './Stat.astro';
import Figure from './Figure.astro';
import Quiz from './Quiz.astro';
import Quote from './Quote.astro';
import Pipeline from '../viz/Pipeline.astro';
import BarChart from '../viz/BarChart.astro';
import AiNesting from '../viz/AiNesting.astro';
import Tokenizer from '../viz/Tokenizer.astro';
import Temperature from '../viz/Temperature.astro';
import Maturity from '../viz/Maturity.astro';
import Hosting from '../viz/Hosting.astro';
import Tco from '../viz/Tco.astro';
import ContextWindow from '../viz/ContextWindow.astro';
import EmbeddingMap from '../viz/EmbeddingMap.astro';
import Chunking from '../viz/Chunking.astro';
import PriorityMatrix from '../viz/PriorityMatrix.astro';
import RagTriangle from '../viz/RagTriangle.astro';
import Layers from '../viz/Layers.astro';
import DataMap from '../viz/DataMap.astro';
import EdgePlacementGrid from '../viz/EdgePlacementGrid.astro';
import EdgeFleetBill from '../viz/EdgeFleetBill.astro';
import IncidentDefense from '../viz/IncidentDefense.astro';
import QualityCheck from '../viz/QualityCheck.astro';
import StarSchema from '../viz/StarSchema.astro';
import ExchangePicker from '../viz/ExchangePicker.astro';
import DataCentric from '../viz/DataCentric.astro';
import GoldenRecord from '../viz/GoldenRecord.astro';
import DataStrategyMatrix from '../viz/DataStrategyMatrix.astro';
import DataOfficeModel from '../viz/DataOfficeModel.astro';
import ValueChain from '../viz/ValueChain.astro';
import Teach from '../viz/Teach.astro';
import Neuron from '../viz/Neuron.astro';
import NextWord from '../viz/NextWord.astro';
import PromptBuilder from '../viz/PromptBuilder.astro';
import Refine from '../viz/Refine.astro';
import ServiceModels from '../viz/ServiceModels.astro';
import Scaling from '../viz/Scaling.astro';
import AzFailure from '../viz/AzFailure.astro';
import SplitModels from '../viz/SplitModels.astro';
import Availability from '../viz/Availability.astro';
import IntegrationTiers from '../viz/IntegrationTiers.astro';
import EffortRatios from '../viz/EffortRatios.astro';
import Prioritize from '../viz/Prioritize.astro';
import CmmiLevels from '../viz/CmmiLevels.astro';
import Harness from '../viz/Harness.astro';
import RackDensity from '../viz/RackDensity.astro';
import ChangeRisk from '../viz/ChangeRisk.astro';
import WorkloadPlacement from '../viz/WorkloadPlacement.astro';
import LockInCheck from '../viz/LockInCheck.astro';
import AutonomyGate from '../viz/AutonomyGate.astro';
import SimulationCost from '../viz/SimulationCost.astro';
import KillChainControls from '../viz/KillChainControls.astro';
import CarbonAwareShift from '../viz/CarbonAwareShift.astro';
import SovereigntySorter from '../viz/SovereigntySorter.astro';
import CapTheorem from '../viz/CapTheorem.astro';
import SyncAsync from '../viz/SyncAsync.astro';
import ApiStyles from '../viz/ApiStyles.astro';
import Idempotence from '../viz/Idempotence.astro';
import Partitioning from '../viz/Partitioning.astro';
import Raid from '../viz/Raid.astro';
import IntegrationTopology from '../viz/IntegrationTopology.astro';
import Monitoring from '../viz/Monitoring.astro';
import CloneDepth from '../viz/CloneDepth.astro';
import ClassExplosion from '../viz/ClassExplosion.astro';
import DecoratorStack from '../viz/DecoratorStack.astro';
import VisitorTradeoff from '../viz/VisitorTradeoff.astro';
import FlyweightMemory from '../viz/FlyweightMemory.astro';
import RefundChain from '../viz/RefundChain.astro';
import CommandRemote from '../viz/CommandRemote.astro';
import ObserverMatch from '../viz/ObserverMatch.astro';
import RuleInterpreter from '../viz/RuleInterpreter.astro';
import StatePlayer from '../viz/StatePlayer.astro';
import MementoHistory from '../viz/MementoHistory.astro';
import SupplyDemand from '../viz/SupplyDemand.astro';
import PurchasingPower from '../viz/PurchasingPower.astro';
import DebtSnowball from '../viz/DebtSnowball.astro';
import CompoundGrowth from '../viz/CompoundGrowth.astro';
import IncomeWaterfall from '../viz/IncomeWaterfall.astro';
import BondPrice from '../viz/BondPrice.astro';
import OrderBook from '../viz/OrderBook.astro';
import Diversify from '../viz/Diversify.astro';
import DcaLump from '../viz/DcaLump.astro';
import EnvelopeTax from '../viz/EnvelopeTax.astro';
import PhiloTimeline from '../viz/PhiloTimeline.astro';
import Syllogism from '../viz/Syllogism.astro';
import FallacyHunt from '../viz/FallacyHunt.astro';
import CartesianDoubt from '../viz/CartesianDoubt.astro';
import InductionChicken from '../viz/InductionChicken.astro';
import ChineseRoom from '../viz/ChineseRoom.astro';
import DesireSorter from '../viz/DesireSorter.astro';
import Trolley from '../viz/Trolley.astro';
import FreedomMap from '../viz/FreedomMap.astro';
import PrisonerDilemma from '../viz/PrisonerDilemma.astro';
import VeilOfIgnorance from '../viz/VeilOfIgnorance.astro';
import ClaudeToolPicker from '../viz/ClaudeToolPicker.astro';
import ConversationCost from '../viz/ConversationCost.astro';

export const components = {
  Callout,
  DeepDive,
  Steps,
  CardGrid,
  Card,
  Compare,
  Takeaways,
  KeyIdea,
  Stat,
  Figure,
  Quiz,
  Quote,
  Pipeline,
  BarChart,
  AiNesting,
  Tokenizer,
  Temperature,
  Maturity,
  Hosting,
  Tco,
  ContextWindow,
  EmbeddingMap,
  Chunking,
  PriorityMatrix,
  RagTriangle,
  Layers,
  DataMap,
  EdgePlacementGrid,
  EdgeFleetBill,
  IncidentDefense,
  QualityCheck,
  StarSchema,
  ExchangePicker,
  DataCentric,
  GoldenRecord,
  DataStrategyMatrix,
  DataOfficeModel,
  ValueChain,
  Teach,
  Neuron,
  NextWord,
  PromptBuilder,
  Refine,
  ServiceModels,
  Scaling,
  AzFailure,
  SplitModels,
  Availability,
  IntegrationTiers,
  EffortRatios,
  Prioritize,
  CmmiLevels,
  Harness,
  RackDensity,
  ChangeRisk,
  WorkloadPlacement,
  LockInCheck,
  AutonomyGate,
  SimulationCost,
  KillChainControls,
  CarbonAwareShift,
  SovereigntySorter,
  CapTheorem,
  SyncAsync,
  ApiStyles,
  Idempotence,
  Partitioning,
  Raid,
  IntegrationTopology,
  Monitoring,
  CloneDepth,
  ClassExplosion,
  DecoratorStack,
  VisitorTradeoff,
  FlyweightMemory,
  RefundChain,
  CommandRemote,
  ObserverMatch,
  RuleInterpreter,
  StatePlayer,
  MementoHistory,
  SupplyDemand,
  PurchasingPower,
  DebtSnowball,
  CompoundGrowth,
  IncomeWaterfall,
  BondPrice,
  OrderBook,
  Diversify,
  DcaLump,
  EnvelopeTax,
  PhiloTimeline,
  Syllogism,
  FallacyHunt,
  CartesianDoubt,
  InductionChicken,
  ChineseRoom,
  DesireSorter,
  Trolley,
  FreedomMap,
  PrisonerDilemma,
  VeilOfIgnorance,
  ClaudeToolPicker,
  ConversationCost,
};
