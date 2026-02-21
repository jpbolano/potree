
import * as THREE from "../../libs/three.js/build/three.module.js";

export const ClassificationScheme = {

	// DEFAULT: {
	// 	0: { visible: true, name: 'Never Classified', color: [0.75, 0.75, 0.75, 1.0] },
	// 	1: { visible: true, name: 'Unassigned', color: [1, 1, 1, 1.0] },
	// 	2: { visible: true, name: 'Ground', color: [1, 0.5, 0.0, 1.0] },
	// 	3: { visible: true, name: 'Low Vegetation', color: [0.0, 0.36, 0.0, 1.0] },
	// 	4: { visible: true, name: 'Medium Vegetation', color: [0.0, 0.78, 0.0, 1.0] },
	// 	5: { visible: true, name: 'High Vegetation', color: [0.0, 1.0, 0.0, 1.0] },
	// 	6: { visible: true, name: 'Building', color: [1.0, 0.0, 0.0, 1.0] },
	// 	7: { visible: true, name: 'Low Point (noise)', color: [1.0, 0.0, 1.0, 1.0] },
	// 	8: { visible: true, name: 'Reserved', color: [0.0, 0.5, 1.0, 1.0] },
	// 	9: { visible: true, name: 'Water', color: [0.0, 0.0, 1.0, 1.0] },
	// 	10: { visible: true, name: 'Rail', color: [1.0, 1.0, 0.0, 1.0] },
	// 	11: { visible: true, name: 'Road surface', color: [0.5, 0.25, 0.0, 1.0] },
	// 	12: { visible: true, name: 'Reserved', color: [1.0, 1.0, 1.0, 1.0] },
	// 	13: { visible: true, name: 'Wire - Guard (Shield)', color: [0.5, 1.0, 1.0, 1.0] },
	// 	14: { visible: true, name: 'Wire - Conductor (Phase)', color: [1.0, 0.0, 1.0, 1.0] },
	// 	15: { visible: true, name: 'Transmission Tower', color: [0.0, 0.0, 1.0, 1.0] },
	// 	16: { visible: true, name: 'Wire-Structure Connector', color: [1.0, 0.80, 0.22, 1.0] },
	// 	17: { visible: true, name: 'Bridge Deck', color: [0.63, 0.88, 0.0, 1.0] },
	// 	18: { visible: true, name: 'High noise', color: [1.0, 1.0, 1.0, 1.0] },
	// }

	DEFAULT : {
		'0': {
			visible: true,
			name: 'random:_0',
			color: [
				0.8955266273071906,
				0.34262892063015316,
				0.2502998052591485,
				1,
			],
		},
		'1': {
			visible: true,
			name: 'random:_1',
			color: [
				0.36096326066262807,
				0.00959528892311845,
				0.11285832662661566,
				1,
			],
		},
		'2': {
			visible: true,
			name: 'random:_2',
			color: [
				0.61043411625355,
				0.9909810410200567,
				0.6712620007499813,
				1,
			],
		},
		'3': {
			visible: true,
			name: 'random:_3',
			color: [
				0.39985813956090566,
				0.7402180959256965,
				0.642452656910562,
				1,
			],
		},
		'4': {
			visible: true,
			name: 'random:_4',
			color: [
				0.4459409020492614,
				0.0012658639106369884,
				0.582306969637923,
				1,
			],
		},
		'5': {
			visible: true,
			name: 'random:_5',
			color: [
				0.6189699225151268,
				0.09686280212693821,
				0.08116073277483549,
				1,
			],
		},
		'6': {
			visible: true,
			name: 'random:_6',
			color: [
				0.8190889198544562,
				0.6431347587152122,
				0.526678794936545,
				1,
			],
		},
		'7': {
			visible: true,
			name: 'random:_7',
			color: [
				0.27892320095181555,
				0.7986320321227821,
				0.7590438468693319,
				1,
			],
		},
		'8': {
			visible: true,
			name: 'random:_8',
			color: [
				0.9824535798425149,
				0.7589726427663261,
				0.32526402666286536,
				1,
			],
		},
		'9': {
			visible: true,
			name: 'random:_9',
			color: [
				0.20750434887269598,
				0.9167439401863479,
				0.4688192194814532,
				1,
			],
		},
		'10': {
			visible: true,
			name: 'random:_10',
			color: [
				0.5129733169328804,
				0.05745970731982941,
				0.8453032176514168,
				1,
			],
		},
		'11': {
			visible: true,
			name: 'random:_11',
			color: [
				0.9040876858094186,
				0.5978827057866184,
				0.8453328190864331,
				1,
			],
		},
		'12': {
			visible: true,
			name: 'random:_12',
			color: [
				0.2697721740233201,
				0.00492293954197609,
				0.22165304280322518,
				1,
			],
		},
		'13': {
			visible: true,
			name: 'random:_13',
			color: [
				0.03874864433523806,
				0.7109192035495313,
				0.12545580977191018,
				1,
			],
		},
		'14': {
			visible: true,
			name: 'random:_14',
			color: [
				0.7218518467417465,
				0.1218610442675907,
				0.8860923374006698,
				1,
			],
		},
		'15': {
			visible: true,
			name: 'random:_15',
			color: [
				0.6131092761943332,
				0.46472359115858397,
				0.46034152797823646,
				1,
			],
		},
		'16': {
			visible: true,
			name: 'random:_16',
			color: [
				0.9261617577726574,
				0.9218102038058927,
				0.5511573012837047,
				1,
			],
		},
		'17': {
			visible: true,
			name: 'random:_17',
			color: [
				0.5925170114722338,
				0.7327644383220415,
				0.7800552749702608,
				1,
			],
		},
		'18': {
			visible: true,
			name: 'random:_18',
			color: [
				0.205397162912207,
				0.6228824166175428,
				0.13119560967524913,
				1,
			],
		},
		'19': {
			visible: true,
			name: 'random:_19',
			color: [
				0.5135395813635654,
				0.1690768644504258,
				0.7279926624071702,
				1,
			],
		},
		'20': {
			visible: true,
			name: 'random:_20',
			color: [
				0.7145619578530348,
				0.0914613138196938,
				0.9110321145248873,
				1,
			],
		},
		'21': {
			visible: true,
			name: 'random:_21',
			color: [
				0.935616501533414,
				0.5629646670777005,
				0.2306920823127555,
				1,
			],
		},
		'22': {
			visible: true,
			name: 'random:_22',
			color: [
				0.21566565155326267,
				0.5122216414230025,
				0.8083912706493448,
				1,
			],
		},
		'23': {
			visible: true,
			name: 'random:_23',
			color: [
				0.25677431207736245,
				0.5817940364240671,
				0.05923734343699816,
				1,
			],
		},
		'24': {
			visible: true,
			name: 'random:_24',
			color: [
				0.8847723572296545,
				0.550887033657584,
				0.936555922156066,
				1,
			],
		},
		'25': {
			visible: true,
			name: 'random:_25',
			color: [
				0.9140177421394323,
				0.2655445662195015,
				0.5067546571323394,
				1,
			],
		},
		'26': {
			visible: true,
			name: 'random:_26',
			color: [
				0.802513964099445,
				0.8419738538807249,
				0.80456290722543,
				1,
			],
		},
		'27': {
			visible: true,
			name: 'random:_27',
			color: [
				0.254471582988665,
				0.7036345270243705,
				0.5827457160535279,
				1,
			],
		},
		'28': {
			visible: true,
			name: 'random:_28',
			color: [
				0.7417299286128494,
				0.06618192430603465,
				0.4963215375863994,
				1,
			],
		},
		'29': {
			visible: true,
			name: 'random:_29',
			color: [
				0.9646183965063316,
				0.16287954165803653,
				0.5044795714325075,
				1,
			],
		},
		'30': {
			visible: true,
			name: 'random:_30',
			color: [
				0.5313642176638768,
				0.37824886011003833,
				0.939857732638123,
				1,
			],
		},
		'31': {
			visible: true,
			name: 'random:_31',
			color: [
				0.5057247957320843,
				0.48314142704972207,
				0.34675963321437564,
				1,
			],
		},
		'32': {
			visible: true,
			name: 'random:_32',
			color: [
				0.5057247957320843,
				0.48314142704972207,
				0.34675963321437564,
				1,
			],
		},
		'33': {
			visible: true,
			name: 'random:_33',
			color: [
				0.5057247957320843,
				0.48314142704972207,
				0.34675963321437564,
				1,
			],
		},
		'34': {
			visible: true,
			name: 'random:_34',
			color: [
				0.5057247957320843,
				0.48314142704972207,
				0.34675963321437564,
				1,
			],
		},
		'35': {
			visible: true,
			name: 'random:_35',
			color: [
				0.5057247957320843,
				0.48314142704972207,
				0.34675963321437564,
				1,
			],
		},
		'36': {
			visible: true,
			name: 'random:_36',
			color: [
				0.5057247957320843,
				0.48314142704972207,
				0.34675963321437564,
				1,
			],
		},
		'37': {
			visible: true,
			name: 'random:_37',
			color: [
				0.5057247957320843,
				0.48314142704972207,
				0.34675963321437564,
				1,
			],
		},
		'38': {
			visible: true,
			name: 'random:_38',
			color: [
				0.5057247957320843,
				0.48314142704972207,
				0.34675963321437564,
				1,
			],
		},
	}
};

Object.defineProperty(ClassificationScheme, 'RANDOM', {
	get: function() { 

		let scheme = {};

		for(let i = 0; i <= 255; i++){
			scheme[i] = new THREE.Vector4(Math.random(), Math.random(), Math.random());
		}

		scheme["DEFAULT"] = new THREE.Vector4(Math.random(), Math.random(), Math.random());

		return scheme;
	}
});