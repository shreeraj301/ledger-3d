export type Id = string
export interface Attachment { id:Id; name:string; type:string; pages:number }
export interface Camera {
 mode:number; current:number; upper:boolean; sunTime:number; hour:number; section:number;
 tagged:boolean; pose:{az:number;el:number;x:number;y:number;z:number;w:number};
 compare:boolean|null; materialChoice:Array<number|null>
}
export interface Mark { id:Id; x:number; y:number; page:number; time:number; name:string; note:string; done?:boolean; view?:Camera }
export interface Issue {
 id:Id; label:string; note:string; time:number; state:'draft'|'approved'|'past';
 marks:Mark[]; asset?:Attachment; art?:number|null; image?:string
}
export interface Drawing { id:Id; code:string; title:string; room:number; versions:Issue[] }
export interface Receipt {
 request:Id; project:string; projectId:Id; title:string; detail:string; actor:string;
 feeImpact:number; timeImpact:string; sheets:string[]; refs:Id[];
 marks:(Mark & {ref:Id})[]; evidence?:Attachment; view?:Camera; selection:string
}
export interface Response {
 kind:'answer'|'ask'|'approve'|'withdraw'|'change'; time:number; name:string;
 note:string; selection?:string; receipt?:Receipt
}
export interface Review {
 id:Id; title:string; refs:Id[]; created:number; room:number; detail:string;
 kind:'drawing'|'scope'|'material'|'choice'|'layout'; parent?:Id;
 fee:number; time:string; options?:string[]; finish?:number; actor:string;
 asset?:Attachment; view?:Camera; marks:(Mark & {ref:Id})[]; log:Response[]
}
export interface Entry { id:Id; time:number; title:string; note:string; studio?:boolean; ref?:Id; asset?:Attachment; view?:Camera; source?:string }
export interface Project {
 id:Id; name:string; location:string; architect:string; archived?:boolean;
 model:'court'|'paper'; palette:0|1|2; docs:Drawing[]; reviews:Review[];
 events:Entry[]; notes:Entry[]; views:{id:Id;title:string;view:Camera}[]
}
export interface Workspace { schema:1; seq:number; projects:Project[]; active:Id }

